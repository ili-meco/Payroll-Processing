import React, { useState, useEffect } from 'react';
import {
  FluentProvider,
  webLightTheme,
  Title1,
  Body1,
  Button,
  Card,
  CardHeader,
  CardPreview,
  Text,
  Spinner,
  MessageBar,
  DataGrid,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridBody,
  DataGridRow,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
  Field,
  Input,
} from '@fluentui/react-components';
import { 
  DocumentPdfRegular, 
  ArrowDownloadRegular, 
  CalendarRegular,
  PersonRegular 
} from '@fluentui/react-icons';
import { apiService } from '../services/ApiService';
import { PayslipMetadata, AppError } from '../types';
import PayslipQuery from './PayslipQuery';

interface PayslipDashboardProps {
  userId: string;
  employeeId: string;
}

interface PayslipListItem {
  id: string;
  startDate: string;
  endDate: string;
  payDate: string;
  status: string;
}

const PayslipDashboard: React.FC<PayslipDashboardProps> = ({ userId, employeeId }) => {
  const [payslips, setPayslips] = useState<PayslipListItem[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<AppError | null>(null);
  const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadPayslips();
  }, [selectedYear, employeeId]);

  const loadPayslips = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const metadata = await apiService.getAvailablePayslips(employeeId, selectedYear, userId);
      
      const payslipItems: PayslipListItem[] = metadata.map(item => ({
        id: item.documentId,
        startDate: '2024-01-01', // These would come from the metadata
        endDate: '2024-01-15',
        payDate: '2024-01-20',
        status: 'Available'
      }));
      
      setPayslips(payslipItems);
    } catch (err) {
      setError({
        message: 'Failed to load payslips',
        details: err instanceof Error ? err.message : 'Unknown error',
        timestamp: new Date()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPayslip = async (payslip: PayslipListItem) => {
    try {
      setDownloadingIds(prev => new Set(prev).add(payslip.id));
      
      const blob = await apiService.getHistoricalPayslip(
        employeeId,
        payslip.startDate,
        payslip.endDate,
        userId
      );
      
      const filename = `payslip_${employeeId}_${payslip.startDate}_${payslip.endDate}.pdf`;
      apiService.downloadBlob(blob, filename);
      
    } catch (err) {
      setError({
        message: 'Failed to download payslip',
        details: err instanceof Error ? err.message : 'Unknown error',
        timestamp: new Date()
      });
    } finally {
      setDownloadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(payslip.id);
        return newSet;
      });
    }
  };

  const columns: TableColumnDefinition<PayslipListItem>[] = [
    createTableColumn<PayslipListItem>({
      columnId: 'period',
      compare: (a, b) => a.startDate.localeCompare(b.startDate),
      renderHeaderCell: () => 'Pay Period',
      renderCell: (item) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarRegular />
          <Text>
            {apiService.formatDate(item.startDate)} - {apiService.formatDate(item.endDate)}
          </Text>
        </div>
      ),
    }),
    createTableColumn<PayslipListItem>({
      columnId: 'payDate',
      compare: (a, b) => a.payDate.localeCompare(b.payDate),
      renderHeaderCell: () => 'Pay Date',
      renderCell: (item) => (
        <Text>{apiService.formatDate(item.payDate)}</Text>
      ),
    }),
    createTableColumn<PayslipListItem>({
      columnId: 'status',
      compare: (a, b) => a.status.localeCompare(b.status),
      renderHeaderCell: () => 'Status',
      renderCell: (item) => (
        <Text>{item.status}</Text>
      ),
    }),
    createTableColumn<PayslipListItem>({
      columnId: 'actions',
      renderHeaderCell: () => 'Actions',
      renderCell: (item) => (
        <Button
          appearance="primary"
          icon={downloadingIds.has(item.id) ? <Spinner size="tiny" /> : <ArrowDownloadRegular />}
          onClick={() => handleDownloadPayslip(item)}
          disabled={downloadingIds.has(item.id)}
        >
          {downloadingIds.has(item.id) ? 'Downloading...' : 'Download'}
        </Button>
      ),
    }),
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title1>Payslip Archive</Title1>
        <Body1>Access your historical payslips in standardized format</Body1>
      </div>

      {/* AI-Powered Quick Query */}
      <PayslipQuery 
        userId={userId} 
        employeeId={employeeId}
        onPayslipRetrieved={(data) => {
          // Handle retrieved payslip data
          console.log('Payslip retrieved:', data);
        }}
      />

      {error && (
        <MessageBar
          intent="error"
          style={{ marginBottom: '16px' }}
        >
          <strong>{error.message}</strong>
          {error.details && <div>{error.details}</div>}
        </MessageBar>
      )}

      <Card style={{ marginBottom: '24px' }}>
        <CardHeader
          header={
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <PersonRegular />
              <Text weight="semibold">Employee: {employeeId}</Text>
            </div>
          }
        />
        <CardPreview>
          <div style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Field label="Year">
              <Input
                type="number"
                value={selectedYear.toString()}
                onChange={(e) => setSelectedYear(parseInt(e.target.value) || new Date().getFullYear())}
                min="2020"
                max={new Date().getFullYear()}
              />
            </Field>
            <Button
              appearance="primary"
              onClick={loadPayslips}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>
        </CardPreview>
      </Card>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <Spinner size="large" label="Loading payslips..." />
        </div>
      ) : (
        <Card>
          <CardHeader
            header={
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <DocumentPdfRegular />
                <Text weight="semibold">Available Payslips ({payslips.length})</Text>
              </div>
            }
          />
          <CardPreview>
            {payslips.length > 0 ? (
              <DataGrid
                items={payslips}
                columns={columns}
                sortable
                getRowId={(item) => item.id}
                style={{ minHeight: '200px' }}
              >
                <DataGridHeader>
                  <DataGridRow>
                    {({ renderHeaderCell }) => (
                      <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
                    )}
                  </DataGridRow>
                </DataGridHeader>
                <DataGridBody<PayslipListItem>>
                  {({ item, rowId }) => (
                    <DataGridRow<PayslipListItem> key={rowId}>
                      {({ renderCell }) => (
                        <DataGridCell>{renderCell(item)}</DataGridCell>
                      )}
                    </DataGridRow>
                  )}
                </DataGridBody>
              </DataGrid>
            ) : (
              <div style={{ padding: '48px', textAlign: 'center' }}>
                <Text>No payslips found for {selectedYear}</Text>
              </div>
            )}
          </CardPreview>
        </Card>
      )}
    </div>
  );
};

export default PayslipDashboard;