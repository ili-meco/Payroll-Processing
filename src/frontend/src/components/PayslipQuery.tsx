import React, { useState, useRef } from 'react';
import {
  Card,
  CardHeader,
  CardPreview,
  Text,
  Button,
  Input,
  Field,
  Spinner,
  MessageBar,
  Badge,
  Avatar,
  Divider
} from '@fluentui/react-components';
import {
  ChatRegular,
  SendRegular,
  DocumentPdfRegular,
  CalendarRegular,
  PersonRegular,
  SparkleRegular
} from '@fluentui/react-icons';
import { apiService } from '../services/ApiService';
import { PayslipQueryResult } from '../types';

interface PayslipQueryProps {
  userId: string;
  employeeId: string;
  onPayslipRetrieved?: (payslipData: any) => void;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  result?: PayslipQueryResult;
}

const PayslipQuery: React.FC<PayslipQueryProps> = ({ userId, employeeId, onPayslipRetrieved }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hi! I can help you find payslips quickly. Try asking things like:\n• \"Show me my January 2024 payslip\"\n• \"What were my earnings last quarter?\"\n• \"Find my most recent payslip\"\n• \"Show all payslips from 2023\"",
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(scrollToBottom, [messages]);

  const parseNaturalLanguageQuery = (query: string): {
    employeeId?: string;
    dateRange?: { start?: string; end?: string };
    action: 'get' | 'list' | 'summary';
    period?: string;
  } => {
    const lowerQuery = query.toLowerCase();
    
    // Extract time periods
    const datePatterns = {
      'january|jan': '01',
      'february|feb': '02',
      'march|mar': '03',
      'april|apr': '04',
      'may': '05',
      'june|jun': '06',
      'july|jul': '07',
      'august|aug': '08',
      'september|sep': '09',
      'october|oct': '10',
      'november|nov': '11',
      'december|dec': '12'
    };

    // Extract year
    const yearMatch = lowerQuery.match(/20\d{2}/);
    const year = yearMatch ? yearMatch[0] : new Date().getFullYear().toString();

    // Extract month
    let month = '';
    for (const [pattern, monthNum] of Object.entries(datePatterns)) {
      if (new RegExp(pattern).test(lowerQuery)) {
        month = monthNum;
        break;
      }
    }

    // Determine action
    let action: 'get' | 'list' | 'summary' = 'list';
    if (lowerQuery.includes('show me') || lowerQuery.includes('get') || lowerQuery.includes('find')) {
      if (month || lowerQuery.includes('recent') || lowerQuery.includes('latest') || lowerQuery.includes('last')) {
        action = 'get';
      }
    }
    if (lowerQuery.includes('summary') || lowerQuery.includes('total') || lowerQuery.includes('earnings')) {
      action = 'summary';
    }

    // Build date range
    let dateRange;
    if (month) {
      const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
      dateRange = {
        start: `${year}-${month}-01`,
        end: `${year}-${month}-${lastDay.toString().padStart(2, '0')}`
      };
    } else if (lowerQuery.includes('recent') || lowerQuery.includes('latest') || lowerQuery.includes('last')) {
      // Get most recent - we'll handle this in the API call
      dateRange = { start: `${year}-01-01`, end: `${year}-12-31` };
    }

    return {
      employeeId,
      dateRange,
      action,
      period: month ? `${year}-${month}` : year
    };
  };

  const handleQuery = async () => {
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      // Call the backend API for natural language processing
      const result = await apiService.queryPayslips(query, employeeId, userId);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: generateResponseMessage(result),
        timestamp: new Date(),
        result
      };

      setMessages(prev => [...prev, assistantMessage]);

      // If a payslip was found, trigger the callback
      if (result.type === 'payslip' && result.success && onPayslipRetrieved) {
        // Convert base64 data back to blob for download
        if (result.data) {
          const binaryString = atob(result.data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: 'application/pdf' });
          onPayslipRetrieved(blob);
        }
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setQuery('');
    }
  };

  const generateResponseMessage = (result: PayslipQueryResult): string => {
    switch (result.type) {
      case 'payslip':
        return `✅ ${result.message}\n\nI found your payslip! You can download it or view the details below.`;
      case 'list':
        const dates = Array.isArray(result.data) ? result.data.map((d: string) => new Date(d).toLocaleDateString()).join(', ') : '';
        return `📋 ${result.message}\n\nAvailable pay periods: ${dates}`;
      case 'summary':
        return `📊 ${result.message}\n\nHere's your payroll summary.`;
      case 'error':
        return `❌ ${result.message}\n\nTry asking for a different time period or check if the payslip exists.`;
      default:
        return "I'm not sure how to help with that request.";
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  const quickActions = [
    { label: 'Latest payslip', query: 'Show me my most recent payslip' },
    { label: 'This year', query: 'Show all payslips from 2024' },
    { label: 'Last month', query: 'Show me my December 2024 payslip' },
    { label: 'Q4 summary', query: 'Show my earnings summary for Q4 2024' }
  ];

  return (
    <Card style={{ marginBottom: '20px' }}>
      <CardHeader
        header={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SparkleRegular style={{ color: '#0078d4' }} />
            <Text weight="semibold">AI Payslip Assistant</Text>
            <Badge color="brand" size="small">Smart Search</Badge>
          </div>
        }
        description="Ask me about your payslips in natural language"
      />
      <CardPreview>
        <div style={{ padding: '16px' }}>
          {/* Quick Actions */}
          <div style={{ marginBottom: '16px' }}>
            <Text size={200} style={{ marginBottom: '8px', display: 'block' }}>
              Quick actions:
            </Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  size="small"
                  appearance="subtle"
                  onClick={() => setQuery(action.query)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>

          <Divider />

          {/* Chat Messages */}
          <div style={{ 
            maxHeight: '300px', 
            overflowY: 'auto', 
            marginBottom: '16px',
            padding: '8px 0'
          }}>
            {messages.map((message) => (
              <div key={message.id} style={{ 
                marginBottom: '16px',
                display: 'flex',
                flexDirection: message.type === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-start',
                gap: '8px'
              }}>
                <Avatar 
                  size={24}
                  name={message.type === 'user' ? 'You' : 'Assistant'}
                  color={message.type === 'user' ? 'colorful' : 'brand'}
                />
                <div style={{
                  backgroundColor: message.type === 'user' ? '#f3f2f1' : '#e6f3ff',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  maxWidth: '70%',
                  whiteSpace: 'pre-wrap'
                }}>
                  <Text size={200}>{message.content}</Text>
                  
                  {message.result?.type === 'payslip' && (
                    <div style={{ marginTop: '8px' }}>
                      <Button
                        size="small"
                        icon={<DocumentPdfRegular />}
                        onClick={() => {
                          // Download the payslip
                          apiService.downloadBlob(message.result!.data, `payslip_${employeeId}.pdf`);
                        }}
                      >
                        Download PDF
                      </Button>
                    </div>
                  )}
                  
                  {message.result?.type === 'list' && message.result.data.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      {message.result.data.slice(0, 3).map((date: string, index: number) => (
                        <Button
                          key={index}
                          size="small"
                          appearance="subtle"
                          style={{ marginRight: '4px', marginBottom: '4px' }}
                          onClick={() => setQuery(`Show me my ${new Date(date).toLocaleDateString()} payslip`)}
                        >
                          {new Date(date).toLocaleDateString()}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Avatar size={24} name="Assistant" />
                <div style={{ 
                  backgroundColor: '#e6f3ff',
                  padding: '8px 12px',
                  borderRadius: '8px'
                }}>
                  <Spinner size="tiny" />
                  <Text size={200} style={{ marginLeft: '8px' }}>Searching...</Text>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <Field>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Input
                value={query}
                onChange={(e, data) => setQuery(data.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about your payslips... (e.g., 'Show me my January payslip')"
                style={{ flex: 1 }}
                disabled={loading}
              />
              <Button
                icon={<SendRegular />}
                onClick={handleQuery}
                disabled={!query.trim() || loading}
                appearance="primary"
              >
                Ask
              </Button>
            </div>
          </Field>
        </div>
      </CardPreview>
    </Card>
  );
};

export default PayslipQuery;