
'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {testAdminConnection} from '@/app/actions/test-admin-connection';

export default function DbTestPage() {
  const [clientResult, setClientResult] = useState<string>('');
  const [serverResult, setServerResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRunTests = async () => {
    setIsLoading(true);

    // Client-side check
    const clientProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'Not Found';
    setClientResult(`Client-side Project ID: ${clientProjectId}`);

    // Server-side check
    setServerResult('Checking server connection...');
    try {
      const response = await testAdminConnection();
      if (response.success) {
        setServerResult(`Server-side Project ID: ${response.projectId}\n\nCollections: ${response.collections?.join(', ') || 'None'}`);
      } else {
        setServerResult(`Server-side check failed: ${response.message}`);
      }
    } catch (error: unknown) {
      setServerResult(`Error: ${(error as Error).message}.`);
    }

    setIsLoading(false);
  };


  return (
    <div className="container mx-auto py-12 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Firebase Connection Test</CardTitle>
          <CardDescription>
            Verify that both the client and server are connecting to the correct Firebase project.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-x-4">
            <Button onClick={handleRunTests} disabled={isLoading}>
              {isLoading ? 'Running...' : 'Run Connection Tests'}
            </Button>
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Client-Side Result:</h3>
              <pre className="mt-2 p-4 bg-muted rounded-lg overflow-x-auto text-sm">
                {clientResult || 'Click the button to check the client-side connection.'}
              </pre>
            </div>
            <div>
              <h3 className="font-semibold">Server-Side Result:</h3>
              <pre className="mt-2 p-4 bg-muted rounded-lg overflow-x-auto text-sm">
                {serverResult || 'Click the button to check the server-side connection.'}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
