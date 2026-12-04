import { MemoryRouter } from 'react-router-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import type { TApproveUser } from 'librechat-data-provider';
import ApproveUser from '~/components/Auth/ApproveUser';
import * as dataProvider from '~/data-provider';

jest.mock('@librechat/client', () => ({
  ...jest.requireActual('@librechat/client'),
  Spinner: () => null,
  ThemeSelector: () => null,
}));

jest.mock('~/data-provider', () => ({
  useApproveUserMutation: jest.fn(),
}));

const mockUseApproveUserMutation = jest.mocked(dataProvider.useApproveUserMutation);

const approveUrl = '/approve?email=user%40example.com&token=raw-token';
const denyUrl = `${approveUrl}&action=deny`;

const idleMutationState = () => ({
  context: undefined,
  data: undefined,
  error: null,
  failureCount: 0,
  failureReason: null,
  isError: false as const,
  isIdle: true as const,
  isLoading: false as const,
  isPaused: false,
  isSuccess: false as const,
  status: 'idle' as const,
  variables: undefined,
  reset: jest.fn(),
});

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ApproveUser />
    </MemoryRouter>,
  );

describe('ApproveUser', () => {
  beforeEach(() => {
    mockUseApproveUserMutation.mockReturnValue({
      ...idleMutationState(),
      mutate: jest.fn(),
      mutateAsync: jest.fn(),
    });
  });

  it('does not consume the approval token until the approver confirms', () => {
    const mutate = jest.fn();
    mockUseApproveUserMutation.mockReturnValue({
      ...idleMutationState(),
      mutate,
      mutateAsync: jest.fn(),
    });

    renderAt(approveUrl);

    expect(screen.getByRole('heading', { name: 'Approve this user?' })).toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Approve user' }));

    expect(mutate).toHaveBeenCalledWith({
      email: 'user@example.com',
      token: 'raw-token',
      action: 'approve',
    });
  });

  it('shows the denial result after the deny action succeeds', async () => {
    mockUseApproveUserMutation.mockImplementation((options) => ({
      ...idleMutationState(),
      mutate: jest.fn((variables: TApproveUser) => {
        options?.onSuccess?.({ message: 'ok' }, variables, undefined);
      }),
      mutateAsync: jest.fn(),
    }));

    renderAt(denyUrl);

    fireEvent.click(screen.getByRole('button', { name: 'Deny user' }));

    const heading = await screen.findByRole('heading', { name: 'User access has been denied' });
    expect(heading).toHaveAttribute('aria-live', 'polite');
  });

  it('shows the failure message when the approval request fails', async () => {
    mockUseApproveUserMutation.mockImplementation((options) => ({
      ...idleMutationState(),
      mutate: jest.fn((variables: TApproveUser) => {
        options?.onError?.(new Error('bad token'), variables, undefined);
      }),
      mutateAsync: jest.fn(),
    }));

    renderAt(approveUrl);

    fireEvent.click(screen.getByRole('button', { name: 'Approve user' }));

    expect(
      await screen.findByRole('heading', { name: 'User approval failed' }),
    ).toBeInTheDocument();
  });

  it('reports an invalid link without calling the API', () => {
    const mutate = jest.fn();
    mockUseApproveUserMutation.mockReturnValue({
      ...idleMutationState(),
      mutate,
      mutateAsync: jest.fn(),
    });

    renderAt('/approve?email=user%40example.com');

    expect(screen.getByRole('heading', { name: 'Invalid approval link' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();
  });
});
