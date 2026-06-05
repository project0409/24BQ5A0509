const { useState, useEffect, useRef } = React;

// --- SVG ICONS AS REACT COMPONENTS ---
const Icons = {
    Dashboard: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <rect x="3" y="3" width="7" height="9" rx="1" />
            <rect x="14" y="3" width="7" height="5" rx="1" />
            <rect x="14" y="12" width="7" height="9" rx="1" />
            <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
    ),
    Register: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
        </svg>
    ),
    Auth: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
        </svg>
    ),
    Logger: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75c.621 0 1.125.504 1.125 1.125v1.875c0 .621-.504 1.125-1.125 1.125H5.625a1.125 1.125 0 01-1.125-1.125V5.625c0-.621.504-1.125 1.125-1.125z" />
        </svg>
    ),
    Code: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
        </svg>
    ),
    Copy: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" width="16" height="16">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376A8.965 8.965 0 0012 12.75a8.965 8.965 0 00-3.75 1.75m9 3.75a8.966 8.966 0 01-3.75-1.75m0 0a8.966 8.966 0 01-3.75 1.75m9.375-10.375H12" />
        </svg>
    ),
    Success: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" width="20" height="20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    Terminal: () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" width="20" height="20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    )
};

const BASE_URL = 'http://4.224.186.213/evaluation-service';

function App() {
    // --- APP STATES ---
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSimulatedMode, setIsSimulatedMode] = useState(false);
    
    // --- USER REGISTRATION VARIABLES ---
    const [regForm, setRegForm] = useState({
        email: '',
        name: '',
        mobileNo: '',
        githubUsername: '',
        rollNo: '',
        accessCode: ''
    });
    
    // --- AUTHENTICATION VARIABLES ---
    const [authForm, setAuthForm] = useState({
        email: '',
        name: '',
        rollNo: '',
        accessCode: '',
        clientID: '',
        clientSecret: ''
    });

    // --- CREDENTIAL VAULT ---
    const [vault, setVault] = useState({
        clientID: localStorage.getItem('clientID') || '',
        clientSecret: localStorage.getItem('clientSecret') || '',
        accessToken: localStorage.getItem('accessToken') || '',
        expiresIn: localStorage.getItem('expiresIn') || ''
    });

    // --- LOGGER MIDDLEWARE FORM ---
    const [logForm, setLogForm] = useState({
        stack: 'backend',
        level: 'info',
        package: 'controller',
        message: 'UserController initialized successfully.'
    });

    // --- RESPONSE WINDOW STATES ---
    const [regResponse, setRegResponse] = useState({ status: 'idle', request: null, response: null });
    const [authResponse, setAuthResponse] = useState({ status: 'idle', request: null, response: null });
    const [logResponse, setLogResponse] = useState({ status: 'idle', request: null, response: null });

    // --- LOG SERVICE HISTORY ---
    const [logHistory, setLogHistory] = useState(() => {
        const localLogs = localStorage.getItem('logHistory');
        return localLogs ? JSON.parse(localLogs) : [
            {
                timestamp: new Date().toLocaleTimeString(),
                stack: 'backend',
                level: 'info',
                package: 'controller',
                message: 'Developer Console loaded. System ready.',
                status: 'simulated'
            }
        ];
    });

    // --- TOAST STATE ---
    const [toast, setToast] = useState({ show: false, message: '' });

    // --- CODE EXPORT LANG STATE ---
    const [exportLang, setExportLang] = useState('nodejs');

    const terminalEndRef = useRef(null);

    // Auto-update authForm client credentials when vault updates
    useEffect(() => {
        setAuthForm(prev => ({
            ...prev,
            clientID: vault.clientID,
            clientSecret: vault.clientSecret
        }));
    }, [vault]);

    // Persist Log History to LocalStorage
    useEffect(() => {
        localStorage.setItem('logHistory', JSON.stringify(logHistory));
        scrollToTerminalBottom();
    }, [logHistory]);

    const scrollToTerminalBottom = () => {
        if (terminalEndRef.current) {
            terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Helper: Show custom Toast notification
    const triggerToast = (message) => {
        setToast({ show: true, message });
        setTimeout(() => setToast({ show: false, message: '' }), 2000);
    };

    // Helper: Copy value and notify
    const handleCopy = (text, label) => {
        navigator.clipboard.writeText(text);
        triggerToast(`${label} copied to clipboard!`);
    };

    // Helper: Clear Vault
    const clearVault = () => {
        localStorage.removeItem('clientID');
        localStorage.removeItem('clientSecret');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('expiresIn');
        localStorage.removeItem('logHistory');
        setVault({ clientID: '', clientSecret: '', accessToken: '', expiresIn: '' });
        setLogHistory([{
            timestamp: new Date().toLocaleTimeString(),
            stack: 'backend',
            level: 'info',
            package: 'controller',
            message: 'Credentials vault cleared.',
            status: 'simulated'
        }]);
        triggerToast('Vault data cleared successfully.');
    };

    // --- HIGHLIGHT JSON SYNTAX ---
    const highlightJSON = (obj) => {
        if (!obj) return '';
        let json = JSON.stringify(obj, null, 2);
        json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
            let cls = 'json-number';
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    cls = 'json-key';
                } else {
                    cls = 'json-string';
                }
            } else if (/true|false/.test(match)) {
                cls = 'json-boolean';
            } else if (/null/.test(match)) {
                cls = 'json-null';
            }
            return `<span class="${cls}">${match}</span>`;
        });
    };

    // --- API HANDLER: REGISTER ---
    const handleRegister = async (e) => {
        e.preventDefault();
        setRegResponse({ status: 'loading', request: regForm, response: null });

        if (isSimulatedMode) {
            // Simulated Register API response
            setTimeout(() => {
                const mockClientID = 'd9cbb699-' + Math.random().toString(36).substr(2, 4) + '-44a5-8d59-8b1befa816da';
                const mockClientSecret = 'tVJaaRBSeXCR' + Math.random().toString(36).substr(2, 4).toUpperCase();
                const mockResponse = {
                    email: regForm.email,
                    name: regForm.name.toLowerCase(),
                    rollNo: regForm.rollNo,
                    accessCode: regForm.accessCode,
                    clientID: mockClientID,
                    clientSecret: mockClientSecret
                };
                setRegResponse({ status: 'success', request: regForm, response: mockResponse });
                
                // Update local storage and vault
                localStorage.setItem('clientID', mockClientID);
                localStorage.setItem('clientSecret', mockClientSecret);
                setVault(prev => ({ ...prev, clientID: mockClientID, clientSecret: mockClientSecret }));

                // Add to log
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'info',
                        package: 'controller',
                        message: `Simulated registration successful for user ${regForm.name}. Client ID generated.`,
                        status: 'simulated'
                    }
                ]);
                triggerToast('Simulated registration completed!');
            }, 800);
            return;
        }

        try {
            const res = await fetch(`${BASE_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(regForm)
            });
            const data = await res.json();
            if (res.ok) {
                setRegResponse({ status: 'success', request: regForm, response: data });
                if (data.clientID && data.clientSecret) {
                    localStorage.setItem('clientID', data.clientID);
                    localStorage.setItem('clientSecret', data.clientSecret);
                    setVault(prev => ({ ...prev, clientID: data.clientID, clientSecret: data.clientSecret }));
                }
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'info',
                        package: 'controller',
                        message: `Live registration request succeeded. Client credentials vault loaded.`,
                        status: 'success'
                    }
                ]);
                triggerToast('User registered successfully!');
            } else {
                setRegResponse({ status: 'error', request: regForm, response: data });
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'error',
                        package: 'controller',
                        message: `Live registration failed: ${data.message || 'API error'}`,
                        status: 'failed'
                    }
                ]);
            }
        } catch (err) {
            setRegResponse({ status: 'error', request: regForm, response: { error: err.message, note: 'Network error. Try toggling Simulated Connection mode in the sidebar if CORS is blocking request.' } });
            setLogHistory(prev => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: 'frontend',
                    level: 'fatal',
                    package: 'controller',
                    message: `Registration HTTP fetch failed: ${err.message}`,
                    status: 'failed'
                }
            ]);
        }
    };

    // --- API HANDLER: AUTHENTICATE ---
    const handleAuthenticate = async (e) => {
        e.preventDefault();
        setAuthResponse({ status: 'loading', request: authForm, response: null });

        if (isSimulatedMode) {
            // Simulated Authentication response
            setTimeout(() => {
                const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlJhbSBLcmlzaG5hIiwiaWF0IjoxNTE2MjM5MDIyfQ.' + Math.random().toString(36).substr(2, 25);
                const mockResponse = {
                    token_type: 'Bearer',
                    access_token: mockToken,
                    expires_in: 1743574344
                };
                setAuthResponse({ status: 'success', request: authForm, response: mockResponse });
                
                // Update local storage and vault
                localStorage.setItem('accessToken', mockToken);
                localStorage.setItem('expiresIn', '1743574344');
                setVault(prev => ({ ...prev, accessToken: mockToken, expiresIn: '1743574344' }));

                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'info',
                        package: 'controller',
                        message: `Simulated authentication successful. Bearer JWT token generated.`,
                        status: 'simulated'
                    }
                ]);
                triggerToast('Simulated authentication completed!');
            }, 800);
            return;
        }

        try {
            const res = await fetch(`${BASE_URL}/auth`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(authForm)
            });
            const data = await res.json();
            if (res.ok) {
                setAuthResponse({ status: 'success', request: authForm, response: data });
                if (data.access_token) {
                    localStorage.setItem('accessToken', data.access_token);
                    localStorage.setItem('expiresIn', data.expires_in || 'N/A');
                    setVault(prev => ({ ...prev, accessToken: data.access_token, expiresIn: data.expires_in || 'N/A' }));
                }
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'info',
                        package: 'controller',
                        message: `Live authentication succeeded. Bearer Token registered.`,
                        status: 'success'
                    }
                ]);
                triggerToast('Authenticated successfully!');
            } else {
                setAuthResponse({ status: 'error', request: authForm, response: data });
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: 'frontend',
                        level: 'error',
                        package: 'controller',
                        message: `Live authentication failed: ${data.message || 'API error'}`,
                        status: 'failed'
                    }
                ]);
            }
        } catch (err) {
            setAuthResponse({ status: 'error', request: authForm, response: { error: err.message, note: 'Network error. Make sure credentials align with registration and CORS is not blocking request.' } });
            setLogHistory(prev => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: 'frontend',
                    level: 'fatal',
                    package: 'controller',
                    message: `Authentication HTTP fetch failed: ${err.message}`,
                    status: 'failed'
                }
            ]);
        }
    };

    // --- API HANDLER: SEND LOG ---
    const handleSendLog = async (e) => {
        if (e) e.preventDefault();
        setLogResponse({ status: 'loading', request: logForm, response: null });

        const requestBody = {
            stack: logForm.stack,
            level: logForm.level,
            package: logForm.package,
            message: logForm.message
        };

        if (isSimulatedMode) {
            // Simulated Log response
            setTimeout(() => {
                const mockResponse = {
                    logged: true,
                    timestamp: new Date().toISOString(),
                    payload: requestBody
                };
                setLogResponse({ status: 'success', request: requestBody, response: mockResponse });
                
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: logForm.stack,
                        level: logForm.level,
                        package: logForm.package,
                        message: logForm.message,
                        status: 'simulated'
                    }
                ]);
                triggerToast('Log created locally (simulated mode).');
            }, 600);
            return;
        }

        if (!vault.accessToken) {
            const errResponse = { error: 'Unauthorized', message: 'You must authenticate first to obtain an Access Token.' };
            setLogResponse({ status: 'error', request: requestBody, response: errResponse });
            setLogHistory(prev => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: logForm.stack,
                    level: 'error',
                    package: 'middleware',
                    message: `Failed to dispatch log: Access Token is missing from the credentials vault.`,
                    status: 'failed'
                }
            ]);
            triggerToast('Missing access token!');
            return;
        }

        try {
            const res = await fetch(`${BASE_URL}/logs`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${vault.accessToken}`
                },
                body: JSON.stringify(requestBody)
            });

            // Some APIs return text or JSON, let's handle both
            let data = {};
            const text = await res.text();
            try {
                data = JSON.parse(text);
            } catch {
                data = { rawResponse: text };
            }

            if (res.ok) {
                setLogResponse({ status: 'success', request: requestBody, response: data });
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: logForm.stack,
                        level: logForm.level,
                        package: logForm.package,
                        message: logForm.message,
                        status: 'success'
                    }
                ]);
                triggerToast('Log pushed to test server!');
            } else {
                setLogResponse({ status: 'error', request: requestBody, response: data });
                setLogHistory(prev => [
                    ...prev,
                    {
                        timestamp: new Date().toLocaleTimeString(),
                        stack: logForm.stack,
                        level: 'error',
                        package: logForm.package,
                        message: `Failed API log dispatch: ${data.message || res.statusText}`,
                        status: 'failed'
                    }
                ]);
            }
        } catch (err) {
            setLogResponse({ status: 'error', request: requestBody, response: { error: err.message, note: 'Is CORS blocking your HTTP call? Check browser console. Try Simulated Connection Mode.' } });
            setLogHistory(prev => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: logForm.stack,
                    level: 'fatal',
                    package: 'middleware',
                    message: `Log dispatch network error: ${err.message}`,
                    status: 'failed'
                }
            ]);
        }
    };

    // --- QUICK SIMULATOR TEMPLATES ---
    const triggerTemplateLog = (stack, level, pckg, message) => {
        setLogForm({ stack, level, package: pckg, message });
        
        // Use functional state updates to dispatch with the correct template
        const requestBody = { stack, level, package: pckg, message };
        
        if (isSimulatedMode) {
            const mockResponse = {
                logged: true,
                timestamp: new Date().toISOString(),
                payload: requestBody
            };
            setLogResponse({ status: 'success', request: requestBody, response: mockResponse });
            setLogHistory(prev => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    stack, level, package: pckg, message,
                    status: 'simulated'
                }
            ]);
            triggerToast('Simulated event logged!');
        } else {
            // Direct call to send without event object
            setTimeout(() => {
                // Trigger fetch dynamically
                sendTemplateLogDirectly(requestBody);
            }, 50);
        }
    };

    const sendTemplateLogDirectly = async (payload) => {
        setLogResponse({ status: 'loading', request: payload, response: null });
        if (!vault.accessToken) {
            setLogResponse({ status: 'error', request: payload, response: { error: 'Unauthorized', message: 'Auth token missing.' } });
            setLogHistory(prev => [...prev, {
                timestamp: new Date().toLocaleTimeString(),
                stack: payload.stack, level: payload.level, package: payload.package,
                message: `Failed: Token missing for event: ${payload.message}`,
                status: 'failed'
            }]);
            return;
        }
        try {
            const res = await fetch(`${BASE_URL}/logs`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${vault.accessToken}`
                },
                body: JSON.stringify(payload)
            });
            const text = await res.text();
            let data = {};
            try { data = JSON.parse(text); } catch { data = { raw: text }; }
            
            if (res.ok) {
                setLogResponse({ status: 'success', request: payload, response: data });
                setLogHistory(prev => [...prev, {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: payload.stack, level: payload.level, package: payload.package,
                    message: payload.message,
                    status: 'success'
                }]);
                triggerToast('Template event logged!');
            } else {
                setLogResponse({ status: 'error', request: payload, response: data });
                setLogHistory(prev => [...prev, {
                    timestamp: new Date().toLocaleTimeString(),
                    stack: payload.stack, level: payload.level, package: payload.package,
                    message: `API Error logging: ${payload.message}`,
                    status: 'failed'
                }]);
            }
        } catch (err) {
            setLogResponse({ status: 'error', request: payload, response: { error: err.message } });
            setLogHistory(prev => [...prev, {
                timestamp: new Date().toLocaleTimeString(),
                stack: payload.stack, level: payload.level, package: payload.package,
                message: `Network Error: ${payload.message}`,
                status: 'failed'
            }]);
        }
    };

    // --- CODE SNIPPET TEXTS ---
    const codeSnippets = {
        nodejs: `// Install dependencies: npm install axios
const axios = require('axios');

/**
 * Reusable Logging Middleware helper
 * @param {('backend'|'frontend')} stack - Application tier
 * @param {('debug'|'info'|'warn'|'error'|'fatal')} level - Log severity
 * @param {('cache'|'controller'|'cron_job'|'db'|'domain'|'handler'|'middleware')} pckg - Subsystem package
 * @param {string} message - Descriptive context message
 */
async function Log(stack, level, pckg, message) {
  const token = process.env.EVAL_SERVICE_TOKEN; // Get authorization token
  
  try {
    const response = await axios.post(
      'http://4.224.186.213/evaluation-service/logs',
      { stack, level, package: pckg, message },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${token}\`
        }
      }
    );
    console.log(\`[ServiceLog] Logged successfully: \${message}\`);
    return response.data;
  } catch (error) {
    console.error(\`[ServiceLog] Logging failed: \`, error.response?.data || error.message);
  }
}

// Example Integrations:
Log('backend', 'error', 'handler', 'received string, expected bool');
Log('backend', 'fatal', 'db', 'Critical database connection failure.');`,

        reactjs: `import React from 'react';

// Setup reusable react logs hook or function
export const useLogger = (token) => {
  const log = async (stack, level, pckg, message) => {
    try {
      const res = await fetch('http://4.224.186.213/evaluation-service/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${token}\`
        },
        body: JSON.stringify({ stack, level, package: pckg, message })
      });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      console.log('Log pushed:', message);
    } catch (err) {
      console.warn('Logger service unavailable. Simulating offline log:', message);
    }
  };

  return { log };
};

// Component usage example
/*
function LoginButton() {
  const { log } = useLogger(myVaultToken);
  
  const handleLogin = () => {
    log('frontend', 'info', 'controller', 'User triggered login submission');
    // perform auth logic...
  }
}
*/`,
        go: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

type LogPayload struct {
	Stack   string \`json:"stack"\`
	Level   string \`json:"level"\`
	Package string \`json:"package"\`
	Message string \`json:"message"\`
}

func Log(token string, stack string, level string, pkg string, message string) {
	url := "http://4.224.186.213/evaluation-service/logs"
	payload := LogPayload{
		Stack:   stack,
		Level:   level,
		Package: pkg,
		Message: message,
	}
	
	jsonValue, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", url, bytes.NewBuffer(jsonValue))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", fmt.Sprintf("Bearer %s", token))
	
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		fmt.Printf("Log dispatch network error: %s\\n", err)
		return
	}
	defer resp.Body.Close()
	
	if resp.StatusCode == http.StatusOK {
		fmt.Println("Log pushed successfully")
	} else {
		fmt.Printf("Failed to push log. Status: %d\\n", resp.StatusCode)
	}
}`
    };

    return (
        <div className="app-container">
            {/* --- SIDEBAR NAV --- */}
            <aside className="sidebar">
                <div>
                    <div className="brand-section">
                        <div className="brand-logo">
                            <Icons.Terminal />
                        </div>
                        <div className="brand-name">
                            <h1>Evaluation Log</h1>
                            <p>Developer Suite</p>
                        </div>
                    </div>

                    <nav>
                        <ul className="nav-menu">
                            <li 
                                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                                onClick={() => setActiveTab('dashboard')}
                            >
                                <Icons.Dashboard /> Dashboard
                            </li>
                            <li 
                                className={`nav-item ${activeTab === 'register' ? 'active' : ''}`}
                                onClick={() => setActiveTab('register')}
                            >
                                <Icons.Register /> 1. Registration
                            </li>
                            <li 
                                className={`nav-item ${activeTab === 'auth' ? 'active' : ''}`}
                                onClick={() => setActiveTab('auth')}
                            >
                                <Icons.Auth /> 2. Authentication
                            </li>
                            <li 
                                className={`nav-item ${activeTab === 'logger' ? 'active' : ''}`}
                                onClick={() => setActiveTab('logger')}
                            >
                                <Icons.Logger /> 3. Log Simulator
                            </li>
                            <li 
                                className={`nav-item ${activeTab === 'code-guide' ? 'active' : ''}`}
                                onClick={() => setActiveTab('code-guide')}
                            >
                                <Icons.Code /> Integration Guide
                            </li>
                        </ul>
                    </nav>
                </div>

                <div className="sidebar-footer">
                    <div className="status-badge">
                        <span className={`status-dot ${isSimulatedMode ? 'offline' : 'online'}`}></span>
                        <span>
                            {isSimulatedMode ? 'Simulated Connection' : 'Live Mode (REST API)'}
                        </span>
                    </div>

                    <div className="mode-toggle">
                        <span>Offline/Mock Mode</span>
                        <label className="toggle-switch">
                            <input 
                                type="checkbox" 
                                checked={isSimulatedMode} 
                                onChange={(e) => {
                                    setIsSimulatedMode(e.target.checked);
                                    triggerToast(e.target.checked ? 'Mock connection activated' : 'Live server API routing active');
                                }} 
                            />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>
            </aside>

            {/* --- MAIN PAGE VIEW --- */}
            <main className="main-content">
                
                {/* --- HEADER --- */}
                <header className="content-header">
                    <div className="header-title">
                        {activeTab === 'dashboard' && (
                            <>
                                <h2>Developer Dashboard</h2>
                                <p>Credential Vault & API Status Metrics</p>
                            </>
                        )}
                        {activeTab === 'register' && (
                            <>
                                <h2>Register with Test Server</h2>
                                <p>Register to obtain your unique Client ID and Client Secret (One-time only)</p>
                            </>
                        )}
                        {activeTab === 'auth' && (
                            <>
                                <h2>Authorize & Get Bearer Token</h2>
                                <p>Authenticate using your Client credentials to fetch your session JWT Authorization Token</p>
                            </>
                        )}
                        {activeTab === 'logger' && (
                            <>
                                <h2>Log Simulator & Live Terminal</h2>
                                <p>Simulate significant events in stack packages and send logs via Middleware POST endpoint</p>
                            </>
                        )}
                        {activeTab === 'code-guide' && (
                            <>
                                <h2>Middleware Integration Snippets</h2>
                                <p>Ready-to-use boilerplate function matching Log(stack, level, package, message) structure</p>
                            </>
                        )}
                    </div>
                </header>

                {/* --- TOAST NOTIFICATIONS --- */}
                {toast.show && (
                    <div className="toast-notification">
                        <span className="toast-success-icon"><Icons.Success /></span>
                        <span>{toast.message}</span>
                    </div>
                )}

                {/* --- TAB VIEW 1: DASHBOARD --- */}
                {activeTab === 'dashboard' && (
                    <div className="dashboard-grid">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div className="quick-stats">
                                <div className="stat-card">
                                    <div className="stat-icon purple">
                                        <Icons.Logger />
                                    </div>
                                    <div className="stat-info">
                                        <h4>Total Service Logs</h4>
                                        <p>{logHistory.length}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon cyan">
                                        <Icons.Auth />
                                    </div>
                                    <div className="stat-info">
                                        <h4>Auth Token Status</h4>
                                        <p>{vault.accessToken ? 'Authorized' : 'Unauthorized'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Service Overview</h3>
                                <p style={{ color: 'hsl(220, 15%, 70%)', lineHeight: '1.6', fontSize: '0.95rem' }}>
                                    This suite enables developers to register, authorize, and push logs to the test evaluation server. 
                                    By using this panel, you can verify your details, generate valid credentials, and test the 
                                    <code>Log(stack, level, package, message)</code> middleware behavior.
                                </p>
                                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                                    <button onClick={() => setActiveTab('register')} className="btn-primary">
                                        Start Registration
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setIsSimulatedMode(true);
                                            setActiveTab('logger');
                                        }} 
                                        className="btn-primary" 
                                        style={{ background: 'transparent', border: '1px solid var(--border-color)' }}
                                    >
                                        Open Log Simulator
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* VAULT PANEL */}
                        <div className="glass-panel vault-panel">
                            <div className="vault-header">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" width="20" height="20" color="var(--accent-cyan)">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                </svg>
                                <h3>Credentials Vault</h3>
                            </div>
                            
                            <div className="vault-item">
                                <div className="vault-item-info">
                                    <span className="vault-item-label">Client ID</span>
                                    <span className="vault-item-value">{vault.clientID || 'Vault Empty (Register to generate)'}</span>
                                </div>
                                {vault.clientID && (
                                    <button className="copy-button" onClick={() => handleCopy(vault.clientID, 'Client ID')}>
                                        <Icons.Copy />
                                    </button>
                                )}
                            </div>

                            <div className="vault-item">
                                <div className="vault-item-info">
                                    <span className="vault-item-label">Client Secret</span>
                                    <span className="vault-item-value">{vault.clientSecret ? '••••••••••••••••••••••••••••••••' : 'Vault Empty'}</span>
                                </div>
                                {vault.clientSecret && (
                                    <button className="copy-button" onClick={() => handleCopy(vault.clientSecret, 'Client Secret')}>
                                        <Icons.Copy />
                                    </button>
                                )}
                            </div>

                            <div className="vault-item">
                                <div className="vault-item-info">
                                    <span className="vault-item-label">Bearer token</span>
                                    <span className="vault-item-value">{vault.accessToken ? `${vault.accessToken.substring(0, 20)}...` : 'Vault Empty'}</span>
                                </div>
                                {vault.accessToken && (
                                    <button className="copy-button" onClick={() => handleCopy(vault.accessToken, 'Token')}>
                                        <Icons.Copy />
                                    </button>
                                )}
                            </div>

                            {vault.clientID && (
                                <button className="clear-vault-btn" onClick={clearVault}>
                                    Clear Stored Credentials
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* --- TAB VIEW 2: REGISTER --- */}
                {activeTab === 'register' && (
                    <div className="split-layout">
                        <div className="glass-panel">
                            <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Registration Form</h3>
                            
                            <form onSubmit={handleRegister}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="reg-name">Full Name</label>
                                        <input 
                                            type="text" 
                                            id="reg-name"
                                            value={regForm.name} 
                                            onChange={(e) => setRegForm({...regForm, name: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="reg-email">College Email ID</label>
                                        <input 
                                            type="email" 
                                            id="reg-email"
                                            value={regForm.email} 
                                            onChange={(e) => setRegForm({...regForm, email: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="reg-roll">Roll Number</label>
                                        <input 
                                            type="text" 
                                            id="reg-roll"
                                            value={regForm.rollNo} 
                                            onChange={(e) => setRegForm({...regForm, rollNo: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="reg-mobile">Mobile Number</label>
                                        <input 
                                            type="tel" 
                                            id="reg-mobile"
                                            value={regForm.mobileNo} 
                                            onChange={(e) => setRegForm({...regForm, mobileNo: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="reg-github">GitHub Username</label>
                                        <input 
                                            type="text" 
                                            id="reg-github"
                                            value={regForm.githubUsername} 
                                            onChange={(e) => setRegForm({...regForm, githubUsername: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="reg-code">Access Code</label>
                                        <input 
                                            type="text" 
                                            id="reg-code"
                                            value={regForm.accessCode} 
                                            onChange={(e) => setRegForm({...regForm, accessCode: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="btn-primary" disabled={regResponse.status === 'loading'}>
                                    {regResponse.status === 'loading' ? 'Submitting...' : 'Register Credentials'}
                                </button>
                            </form>
                            
                            <div style={{ marginTop: '1.5rem' }}>
                                <blockquote style={{ borderLeft: '3px solid var(--color-warn)', paddingLeft: '1rem', color: 'hsl(220, 15%, 70%)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                                    <strong>Note:</strong> You can register only once on the server. Your Client ID and Client Secret cannot be retrieved again, but our Vault will store them in local storage.
                                </blockquote>
                            </div>
                        </div>

                        {/* RESPONSE DISPLAY */}
                        <div className="glass-panel response-card">
                            <div className="response-header">
                                <h3 style={{ fontWeight: 600 }}>API Terminal</h3>
                                <span className={`response-status ${regResponse.status}`}>
                                    {regResponse.status === 'idle' && 'READY'}
                                    {regResponse.status === 'loading' && 'PROCESSING'}
                                    {regResponse.status === 'success' && 'STATUS: 200 OK'}
                                    {regResponse.status === 'error' && 'STATUS: ERROR'}
                                </span>
                            </div>

                            <span style={{ fontSize: '0.8rem', color: 'hsl(220, 15%, 50%)', marginBottom: '0.5rem', display: 'block' }}>REQUEST PAYLOAD:</span>
                            <div className="code-container" style={{ maxHeight: '120px', marginBottom: '1rem' }}>
                                <pre dangerouslySetInnerHTML={{ __html: regResponse.request ? highlightJSON(regResponse.request) : '// Submit form to see payload' }} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.8rem', color: 'hsl(220, 15%, 50%)' }}>RESPONSE DATA:</span>
                                {regResponse.status === 'success' && (
                                    <button 
                                        onClick={() => handleCopy(JSON.stringify(regResponse.response, null, 2), 'Response payload')} 
                                        className="copy-button"
                                        style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                                    >
                                        Copy JSON
                                    </button>
                                )}
                            </div>
                            <div className="code-container">
                                <pre dangerouslySetInnerHTML={{ __html: regResponse.response ? highlightJSON(regResponse.response) : '// Awaiting submission...' }} />
                            </div>
                            
                            {regResponse.status === 'success' && (
                                <button onClick={() => setActiveTab('auth')} className="btn-primary" style={{ marginTop: '1rem', alignSelf: 'flex-end' }}>
                                    Proceed to Authentication →
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* --- TAB VIEW 3: AUTHENTICATE --- */}
                {activeTab === 'auth' && (
                    <div className="split-layout">
                        <div className="glass-panel">
                            <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Authentication Request</h3>
                            
                            <form onSubmit={handleAuthenticate}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="auth-email">Email ID</label>
                                        <input 
                                            type="email" 
                                            id="auth-email"
                                            value={authForm.email} 
                                            onChange={(e) => setAuthForm({...authForm, email: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="auth-name">Name</label>
                                        <input 
                                            type="text" 
                                            id="auth-name"
                                            value={authForm.name} 
                                            onChange={(e) => setAuthForm({...authForm, name: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="auth-roll">Roll Number</label>
                                        <input 
                                            type="text" 
                                            id="auth-roll"
                                            value={authForm.rollNo} 
                                            onChange={(e) => setAuthForm({...authForm, rollNo: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="auth-code">Access Code</label>
                                        <input 
                                            type="text" 
                                            id="auth-code"
                                            value={authForm.accessCode} 
                                            onChange={(e) => setAuthForm({...authForm, accessCode: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label htmlFor="auth-client-id">Client ID</label>
                                        <input 
                                            type="text" 
                                            id="auth-client-id"
                                            placeholder="Enter Client ID from registration step"
                                            value={authForm.clientID} 
                                            onChange={(e) => setAuthForm({...authForm, clientID: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label htmlFor="auth-client-secret">Client Secret</label>
                                        <input 
                                            type="text" 
                                            id="auth-client-secret"
                                            placeholder="Enter Client Secret"
                                            value={authForm.clientSecret} 
                                            onChange={(e) => setAuthForm({...authForm, clientSecret: e.target.value})} 
                                            required 
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="btn-primary" disabled={authResponse.status === 'loading'}>
                                    {authResponse.status === 'loading' ? 'Authenticating...' : 'Request Auth Token'}
                                </button>
                            </form>
                        </div>

                        {/* RESPONSE DISPLAY */}
                        <div className="glass-panel response-card">
                            <div className="response-header">
                                <h3 style={{ fontWeight: 600 }}>Token Terminal</h3>
                                <span className={`response-status ${authResponse.status}`}>
                                    {authResponse.status === 'idle' && 'READY'}
                                    {authResponse.status === 'loading' && 'PROCESSING'}
                                    {authResponse.status === 'success' && 'STATUS: 200 OK'}
                                    {authResponse.status === 'error' && 'STATUS: ERROR'}
                                </span>
                            </div>

                            <span style={{ fontSize: '0.8rem', color: 'hsl(220, 15%, 50%)', marginBottom: '0.5rem', display: 'block' }}>REQUEST PAYLOAD:</span>
                            <div className="code-container" style={{ maxHeight: '120px', marginBottom: '1rem' }}>
                                <pre dangerouslySetInnerHTML={{ __html: authResponse.request ? highlightJSON(authResponse.request) : '// Submit credentials to see payload' }} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.8rem', color: 'hsl(220, 15%, 50%)' }}>RESPONSE DATA:</span>
                                {authResponse.status === 'success' && (
                                    <button 
                                        onClick={() => handleCopy(JSON.stringify(authResponse.response, null, 2), 'Auth Response')} 
                                        className="copy-button"
                                        style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                                    >
                                        Copy JSON
                                    </button>
                                )}
                            </div>
                            <div className="code-container">
                                <pre dangerouslySetInnerHTML={{ __html: authResponse.response ? highlightJSON(authResponse.response) : '// Awaiting authentication...' }} />
                            </div>
                            
                            {authResponse.status === 'success' && (
                                <button onClick={() => setActiveTab('logger')} className="btn-primary" style={{ marginTop: '1rem', alignSelf: 'flex-end' }}>
                                    Open Log Simulator →
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* --- TAB VIEW 4: LOGGER SIMULATOR --- */}
                {activeTab === 'logger' && (
                    <div className="split-layout">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* LOG FORM */}
                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1.25rem', fontWeight: 600 }}>Create Log Event</h3>
                                
                                <form onSubmit={handleSendLog}>
                                    <div className="form-grid" style={{ marginBottom: '1rem' }}>
                                        <div className="form-group">
                                            <label htmlFor="log-stack">Stack</label>
                                            <select 
                                                id="log-stack"
                                                value={logForm.stack}
                                                onChange={(e) => setLogForm({...logForm, stack: e.target.value})}
                                            >
                                                <option value="backend">backend</option>
                                                <option value="frontend">frontend</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="log-level">Level</label>
                                            <select 
                                                id="log-level"
                                                value={logForm.level}
                                                onChange={(e) => setLogForm({...logForm, level: e.target.value})}
                                            >
                                                <option value="debug">debug</option>
                                                <option value="info">info</option>
                                                <option value="warn">warn</option>
                                                <option value="error">error</option>
                                                <option value="fatal">fatal</option>
                                            </select>
                                        </div>
                                        <div className="form-group full-width">
                                            <label htmlFor="log-package">Package</label>
                                            <select 
                                                id="log-package"
                                                value={logForm.package}
                                                onChange={(e) => setLogForm({...logForm, package: e.target.value})}
                                            >
                                                <option value="cache">cache</option>
                                                <option value="controller">controller</option>
                                                <option value="cron_job">cron_job</option>
                                                <option value="db">db</option>
                                                <option value="domain">domain</option>
                                                <option value="handler">handler</option>
                                                <option value="middleware">middleware</option>
                                            </select>
                                        </div>
                                        <div className="form-group full-width">
                                            <label htmlFor="log-message">Message</label>
                                            <textarea 
                                                id="log-message"
                                                value={logForm.message}
                                                onChange={(e) => setLogForm({...logForm, message: e.target.value})}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={logResponse.status === 'loading'}>
                                        {logResponse.status === 'loading' ? 'Dispatching Log...' : 'Submit Log Payload'}
                                    </button>
                                </form>
                            </div>

                            {/* LOG EVENT TEMPLATES */}
                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Quick Log Templates</h3>
                                <div className="template-grid">
                                    <button 
                                        className="template-card"
                                        onClick={() => triggerTemplateLog('backend', 'info', 'cache', 'Redis cache hit: key="user:session:1024"')}
                                    >
                                        <div className="template-title" style={{ color: 'var(--color-info)' }}>Cache Hit</div>
                                        <div className="template-desc">Logs a standard cache read success in the backend.</div>
                                    </button>
                                    <button 
                                        className="template-card warning"
                                        onClick={() => triggerTemplateLog('backend', 'warn', 'middleware', 'Slow query warning: controller execution took 342ms')}
                                    >
                                        <div className="template-title" style={{ color: 'var(--color-warn)' }}>Slow Query</div>
                                        <div className="template-desc">Dispatches warning log about controller latency.</div>
                                    </button>
                                    <button 
                                        className="template-card error"
                                        onClick={() => triggerTemplateLog('backend', 'error', 'handler', 'received string, expected bool')}
                                    >
                                        <div className="template-title" style={{ color: 'var(--color-error)' }}>Type Mismatch</div>
                                        <div className="template-desc">Dispatches type mismatch error in route handler.</div>
                                    </button>
                                    <button 
                                        className="template-card error"
                                        style={{ gridColumn: 'span 3' }}
                                        onClick={() => triggerTemplateLog('backend', 'fatal', 'db', 'Critical database connection failure. Server shutdown initiated.')}
                                    >
                                        <div className="template-title" style={{ color: '#ff3344' }}>🚨 Database Crash (Fatal)</div>
                                        <div className="template-desc">Dispatches a critical database connection failure to the monitoring system.</div>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* LIVE LOGGER SERVICE TERMINAL */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="glass-panel" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Icons.Terminal /> Live Stream Console
                                    </h3>
                                    <button 
                                        onClick={() => setLogHistory([])} 
                                        className="copy-button"
                                        style={{ fontSize: '0.75rem', padding: '2px 8px', border: '1px solid var(--border-color)' }}
                                    >
                                        Clear Screen
                                    </button>
                                </div>

                                <div className="terminal">
                                    {logHistory.length === 0 ? (
                                        <div style={{ color: 'hsl(220, 15%, 40%)', textAlign: 'center', marginTop: '100px' }}>
                                            No logs in buffer. Send a log or trigger a template.
                                        </div>
                                    ) : (
                                        logHistory.map((item, idx) => (
                                            <div key={idx} className="terminal-line">
                                                <span className="log-time">[{item.timestamp}]</span>
                                                <span className={`log-level ${item.level}`}>{item.level}</span>
                                                <span className="log-meta">[{item.stack}::{item.package}]</span>
                                                <span className="log-message">{item.message}</span>
                                                <span className={`log-status ${item.status}`}>
                                                    {item.status === 'success' && '✓'}
                                                    {item.status === 'simulated' && '•'}
                                                    {item.status === 'failed' && '✗'}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                    <div ref={terminalEndRef} />
                                </div>
                            </div>

                            {/* LAST LOG SERVICE RESPONSE */}
                            <div className="glass-panel" style={{ height: '180px', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'hsl(220, 15%, 50%)' }}>LAST ENDPOINT RESPONSE:</span>
                                    {logResponse.status === 'success' && <span style={{ color: 'var(--color-success)', fontSize: '0.8rem', fontWeight: 600 }}>LOGGED OK</span>}
                                    {logResponse.status === 'error' && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', fontWeight: 600 }}>DISPATCH FAIL</span>}
                                </div>
                                <div className="code-container" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                                    <pre dangerouslySetInnerHTML={{ __html: logResponse.response ? highlightJSON(logResponse.response) : '// Waiting for next log trigger...' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB VIEW 5: CODE EXPORT GUIDE --- */}
                {activeTab === 'code-guide' && (
                    <div className="glass-panel">
                        <div className="code-export-tabs">
                            <button 
                                className={`export-tab ${exportLang === 'nodejs' ? 'active' : ''}`}
                                onClick={() => setExportLang('nodejs')}
                            >
                                Node.js / Express
                            </button>
                            <button 
                                className={`export-tab ${exportLang === 'reactjs' ? 'active' : ''}`}
                                onClick={() => setExportLang('reactjs')}
                            >
                                React Frontend
                            </button>
                            <button 
                                className={`export-tab ${exportLang === 'go' ? 'active' : ''}`}
                                onClick={() => setExportLang('go')}
                            >
                                Go Lang
                            </button>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '0.85rem', color: 'hsl(220, 15%, 60%)' }}>
                                Copy middleware wrapper source code to integrate with your codebase:
                            </span>
                            <button 
                                onClick={() => handleCopy(codeSnippets[exportLang], exportLang)} 
                                className="btn-primary"
                                style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                            >
                                <Icons.Copy /> Copy Snippet
                            </button>
                        </div>

                        <div className="code-container" style={{ maxExpandedHeight: '600px', height: '450px' }}>
                            <pre style={{ color: 'hsl(220, 15%, 90%)', lineHeight: '1.5' }}>
                                {codeSnippets[exportLang]}
                            </pre>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

// Render React App to DOM
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
