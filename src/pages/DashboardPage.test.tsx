import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as AuthContextModule from '../context/AuthContext';
import { productApi } from '../api/productApi';

vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

vi.mock('../api/productApi', () => ({
    productApi: {
        getProducts: vi.fn(),
    }
}));

const mockProducts = [
    { id: 1, name: 'Product A', description: 'Desc A', price: 100 },
    { id: 2, name: 'Product B', description: 'Desc B', price: 200 }
];

const renderDashboardPage = () => {
    return render(
        <MemoryRouter initialEntries={['/dashboard']}>
            <Routes>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin" element={<div data-testid="admin-page">Admin</div>} />
                <Route path="/login" element={<div data-testid="login-page">Login Page</div>} />
            </Routes>
        </MemoryRouter>
    );
};

describe('DashboardPage', () => {
    const mockLogout = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
            user: { id: '1', username: 'TestUser', email: 'user@test.com', role: 'user' },
            logout: mockLogout,
        } as any);

        // Default API behavior
        vi.spyOn(productApi, 'getProducts').mockResolvedValue(mockProducts as any);
    });

    describe('前端元素', () => {
        it('畫面初始渲染包含必要元素 (一般用戶角色)', async () => {
            renderDashboardPage();

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            expect(screen.getByRole('heading', { name: '儀表板' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登出' })).toBeInTheDocument();
            expect(screen.queryByRole('link', { name: /管理後台/i })).not.toBeInTheDocument();
            expect(screen.getByText('Welcome, TestUser 👋')).toBeInTheDocument();
            expect(screen.getByText('T')).toBeInTheDocument(); // Avatar
            expect(screen.getByText('一般用戶')).toBeInTheDocument();
            expect(screen.getByText('商品列表')).toBeInTheDocument();
        });

        it('畫面初始渲染包含必要元素 (Admin 角色)', async () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                user: { id: '2', username: 'AdminUser', email: 'admin@test.com', role: 'admin' },
                logout: mockLogout,
            } as any);

            renderDashboardPage();

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            const adminLink = screen.getByRole('link', { name: /管理後台/i });
            expect(adminLink).toBeInTheDocument();
            expect(adminLink).toHaveAttribute('href', '/admin');
            expect(screen.getByText('管理員')).toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('點擊登出按鈕', async () => {
            renderDashboardPage();
            const user = userEvent.setup();

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            await user.click(screen.getByRole('button', { name: '登出' }));

            expect(mockLogout).toHaveBeenCalled();
            expect(screen.getByTestId('login-page')).toBeInTheDocument();
        });
    });

    describe('Mock API', () => {
        it('初始化載入商品中狀態', () => {
            // Keep the promise unresolved to trigger loading state
            vi.spyOn(productApi, 'getProducts').mockImplementation(() => new Promise(() => { }));

            renderDashboardPage();

            expect(screen.getByText('載入商品中...')).toBeInTheDocument();
        });

        it('成功載入商品列表', async () => {
            renderDashboardPage();

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            expect(screen.queryByText('無法載入商品資料')).not.toBeInTheDocument();

            // Check if products are rendered
            expect(screen.getByText('Product A')).toBeInTheDocument();
            expect(screen.getByText('Desc A')).toBeInTheDocument();
            expect(screen.getByText('NT$ 100')).toBeInTheDocument();

            expect(screen.getByText('Product B')).toBeInTheDocument();
            expect(screen.getByText('Desc B')).toBeInTheDocument();
            expect(screen.getByText('NT$ 200')).toBeInTheDocument();
        });

        it('載入商品失敗', async () => {
            const errorResponse = {
                response: {
                    status: 500,
                    data: {
                        message: '無法連接伺服器'
                    }
                }
            };
            vi.spyOn(productApi, 'getProducts').mockRejectedValue(errorResponse);

            renderDashboardPage();

            await waitFor(() => {
                expect(screen.getByText('無法連接伺服器')).toBeInTheDocument();
            });

            // Should not show generic default message when message is provided
            expect(screen.queryByText('無法載入商品資料')).not.toBeInTheDocument();
        });

        it('載入商品失敗 (無提供 message)', async () => {
            const errorResponse = {
                response: {
                    status: 500,
                    // no data.message
                }
            };
            vi.spyOn(productApi, 'getProducts').mockRejectedValue(errorResponse);

            renderDashboardPage();

            await waitFor(() => {
                expect(screen.getByText('無法載入商品資料')).toBeInTheDocument();
            });
        });

        it('載入商品失敗 (401 Unauthorized)', async () => {
            const errorResponse = {
                response: {
                    status: 401
                }
            };
            vi.spyOn(productApi, 'getProducts').mockRejectedValue(errorResponse);

            renderDashboardPage();

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            // The error banner shouldn't render "無法載入商品資料" or any other message because 401 returns early
            expect(screen.queryByText('無法載入商品資料')).not.toBeInTheDocument();
            const errorBanners = screen.queryAllByText('⚠️');
            expect(errorBanners.length).toBe(0);
        });
    });
});
