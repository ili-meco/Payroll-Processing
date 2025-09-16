// Configuration for different environments
export const config = {
  development: {
    apiBaseUrl: 'http://localhost:7071/api',
    msalConfig: {
      auth: {
        clientId: process.env.REACT_APP_CLIENT_ID || 'your-client-id',
        authority: `https://login.microsoftonline.com/${process.env.REACT_APP_TENANT_ID || 'your-tenant-id'}`,
        redirectUri: 'http://localhost:3000'
      },
      cache: {
        cacheLocation: 'sessionStorage',
        storeAuthStateInCookie: false,
      }
    }
  },
  production: {
    apiBaseUrl: '/api',
    msalConfig: {
      auth: {
        clientId: process.env.REACT_APP_CLIENT_ID || 'your-client-id',
        authority: `https://login.microsoftonline.com/${process.env.REACT_APP_TENANT_ID || 'your-tenant-id'}`,
        redirectUri: window.location.origin
      },
      cache: {
        cacheLocation: 'sessionStorage',
        storeAuthStateInCookie: false,
      }
    }
  }
};

const environment = process.env.NODE_ENV || 'development';
export const appConfig = config[environment as keyof typeof config];

export const loginRequest = {
  scopes: ['User.Read']
};