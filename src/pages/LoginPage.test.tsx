import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LoginPage } from './LoginPage';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as AuthContextModule from '../context/AuthContext';

// Mock the AuthContext module
vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

const renderLoginPage = () => {
    return render(
        <MemoryRouter initialEntries={['/login']}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<div data-testid="dashboard-page">Dashboard</div>} />
            </Routes>
        </MemoryRouter>
    );
};

describe('LoginPage', () => {
    const mockLogin = vi.fn();
    const mockClearAuthExpiredMessage = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();

        // Default auth state
        vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
            isAuthenticated: false,
            login: mockLogin,
            authExpiredMessage: null,
            clearAuthExpiredMessage: mockClearAuthExpiredMessage,
        } as any);
    });

    describe('驗證權限', () => {
        it('已登入使用者直接存取登入頁', async () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                isAuthenticated: true,
                login: mockLogin,
                authExpiredMessage: null,
                clearAuthExpiredMessage: mockClearAuthExpiredMessage,
            } as any);

            renderLoginPage();

            await waitFor(() => {
                expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
            });
        });

        it('顯示授權過期訊息', async () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                isAuthenticated: false,
                login: mockLogin,
                authExpiredMessage: '登入已過期',
                clearAuthExpiredMessage: mockClearAuthExpiredMessage,
            } as any);

            renderLoginPage();

            expect(screen.getByText('登入已過期')).toBeInTheDocument();
            expect(mockClearAuthExpiredMessage).toHaveBeenCalled();
        });
    });

    describe('前端元素', () => {
        it('畫面初始渲染包含必要元素', () => {
            renderLoginPage();

            expect(screen.getByRole('heading', { name: '歡迎回來' })).toBeInTheDocument();
            expect(screen.getByText('請登入以繼續')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('至少 8 個字元，需包含英數')).toBeInTheDocument();

            const loginButton = screen.getByRole('button', { name: '登入' });
            expect(loginButton).toBeInTheDocument();
            expect(loginButton).not.toBeDisabled();
        });
    });

    describe('function 邏輯', () => {
        it('Email 格式驗證失敗', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            await user.type(screen.getByPlaceholderText('you@example.com'), 'invalid-email');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('密碼長度驗證失敗', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            await user.type(screen.getByPlaceholderText('you@example.com'), 'test@example.com');
            await user.type(screen.getByPlaceholderText('至少 8 個字元，需包含英數'), '1234567');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('密碼格式 (缺英文字母或數字) 驗證失敗', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            await user.type(screen.getByPlaceholderText('you@example.com'), 'test@example.com');
            await user.type(screen.getByPlaceholderText('至少 8 個字元，需包含英數'), '12345678');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });
    });

    describe('Mock API', () => {
        it('登入成功流程', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            mockLogin.mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)));

            await user.type(screen.getByPlaceholderText('you@example.com'), 'test@example.com');
            await user.type(screen.getByPlaceholderText('至少 8 個字元，需包含英數'), 'Password123');

            const submitProcess = user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByRole('button', { name: /登入中/i })).toBeDisabled();
                expect(screen.getByPlaceholderText('you@example.com')).toBeDisabled();
                expect(screen.getByPlaceholderText('至少 8 個字元，需包含英數')).toBeDisabled();
            });

            await submitProcess;

            await waitFor(() => {
                expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
            });
        });

        it('登入失敗流程', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            const axiosError = {
                response: {
                    data: {
                        message: '帳號或密碼錯誤'
                    }
                }
            };
            mockLogin.mockRejectedValue(axiosError);

            await user.type(screen.getByPlaceholderText('you@example.com'), 'wrong@example.com');
            await user.type(screen.getByPlaceholderText('至少 8 個字元，需包含英數'), 'Wrong123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByText('帳號或密碼錯誤')).toBeInTheDocument();
            });

            expect(screen.getByRole('button', { name: '登入' })).not.toBeDisabled();
        });

        it('登入失敗流程 (未提供錯誤訊息)', async () => {
            renderLoginPage();
            const user = userEvent.setup();

            const axiosError = {
                response: {} // network error or no data
            };
            mockLogin.mockRejectedValue(axiosError);

            await user.type(screen.getByPlaceholderText('you@example.com'), 'wrong@example.com');
            await user.type(screen.getByPlaceholderText('至少 8 個字元，需包含英數'), 'Wrong123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByText('登入失敗，請稍後再試')).toBeInTheDocument();
            });
        });
    });
});
