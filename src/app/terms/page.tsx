export default function TermsAndConditionsPage() {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
          <h1 className="text-4xl font-bold font-poppins mb-6">Terms and Conditions</h1>
  
          <div className="space-y-6 text-foreground/80 font-inter">
            <p>
              Welcome to Beauty Book! These terms and conditions outline the rules and regulations for the use of our
              application, located at [Your App URL].
            </p>
  
            <p>
              By accessing this application, we assume you accept these terms and conditions. Do not continue to use Beauty
              Book if you do not agree to all of the terms and conditions stated on this page.
            </p>
  
            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">1. Definitions</h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Client:</strong> Refers to a user seeking beauty services.</li>
                <li><strong>Provider:</strong> Refers to a professional or business offering beauty services.</li>
                <li><strong>Service:</strong> Refers to any beauty treatment or appointment offered or booked through the app.</li>
              </ul>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">2. Accounts</h2>
              <p>
                When you create an account with us, you must provide information that is accurate, complete, and current at
                all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of
                your account on our Service.
              </p>
              <p>
                You are responsible for safeguarding the password that you use to access the Service and for any activities
                or actions under your password.
              </p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">3. Bookings and Cancellations</h2>
              <p>
                Clients can book services with Providers through the application. Each Provider will have their own
                cancellation policy, which will be displayed during the booking process. It is the Client&apos;s responsibility
                to review and understand the Provider&apos;s cancellation policy.
              </p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">4. Content</h2>
              <p>
                Our Service allows you to post, link, store, share and otherwise make available certain information, text,
                graphics, videos, or other material. You are responsible for the Content that you post to the Service,
                including its legality, reliability, and appropriateness.
              </p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">5. Limitation Of Liability</h2>
              <p>
                In no event shall Beauty Book, nor its directors, employees, partners, agents, suppliers, or affiliates,
                be liable for any indirect, incidental, special, consequential or punitive damages, including without
                limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access
                to or use of or inability to access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold font-poppins mt-8 mb-4">6. Changes to Terms</h2>
              <p>
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will
                provide at least 30 days&apos; notice prior to any new terms taking effect. What constitutes a material
                change will be determined at our sole discretion.
              </p>
            </section>
  
            <p className="mt-8">
              By continuing to access or use our Service after those revisions become effective, you agree to be bound by
              the revised terms. If you do not agree to the new terms, please stop using the Service.
            </p>
  
            <p className="mt-8">
              <strong>Last updated:</strong> {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    );
  }
  