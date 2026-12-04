import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Spinner, ThemeSelector } from '@librechat/client';
import { useApproveUserMutation } from '~/data-provider';
import { useLocalize } from '~/hooks';

function ApproveUser() {
  const localize = useLocalize();
  const [params] = useSearchParams();

  const [headerText, setHeaderText] = useState<string>('');
  const [resolved, setResolved] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const token = useMemo(() => params.get('token') || '', [params]);
  const email = useMemo(() => params.get('email') || '', [params]);
  const action = useMemo(() => params.get('action') || 'approve', [params]);
  const isDeny = action === 'deny';

  const approveUserMutation = useApproveUserMutation({
    onSuccess: () => {
      setHeaderText(localize(isDeny ? 'com_auth_deny_success' : 'com_auth_approve_success'));
      setResolved(true);
    },
    onError: () => {
      setHeaderText(localize(isDeny ? 'com_auth_deny_failed' : 'com_auth_approve_failed'));
      setResolved(true);
    },
  });

  const invalidLink = !(token && email);
  const awaitingConfirmation = !invalidLink && !submitted && !resolved;

  /**
   * A valid link waits for an explicit click so email security scanners that open links
   * do not approve or deny the account by merely following the single-use link.
   */
  const handleConfirm = () => {
    if (submitted || invalidLink) {
      return;
    }
    setSubmitted(true);
    approveUserMutation.mutate({ email, token, action });
  };

  let statusText = headerText;
  if (invalidLink) {
    statusText = localize('com_auth_approve_invalid');
  } else if (awaitingConfirmation) {
    statusText = localize(
      isDeny ? 'com_auth_deny_confirm_title' : 'com_auth_approve_confirm_title',
    );
  } else if (!resolved) {
    statusText = localize(isDeny ? 'com_auth_deny_in_progress' : 'com_auth_approve_in_progress');
  }

  return (
    <div className="bg-surface-primary flex min-h-screen flex-col items-center justify-center pt-6 sm:pt-0">
      <div className="absolute inset-s-0 bottom-0 m-4">
        <ThemeSelector />
      </div>
      <div className="flex flex-col items-center justify-center">
        <h1
          aria-live="polite"
          aria-atomic="true"
          className="text-text-primary mb-4 text-center text-3xl font-semibold"
        >
          {statusText}
        </h1>
        {awaitingConfirmation && (
          <>
            <p className="text-text-secondary mb-6 max-w-md px-4 text-center text-lg">
              {localize(
                isDeny
                  ? 'com_auth_deny_confirm_description'
                  : 'com_auth_approve_confirm_description',
                { 0: email },
              )}
            </p>
            <Button type="button" onClick={handleConfirm}>
              {localize(isDeny ? 'com_auth_deny_confirm' : 'com_auth_approve_confirm')}
            </Button>
          </>
        )}
        {!awaitingConfirmation && !invalidLink && !resolved && (
          <div className="text-accent-primary mt-4 flex justify-center">
            <Spinner className="h-8 w-8" />
          </div>
        )}
      </div>
    </div>
  );
}

export default ApproveUser;
