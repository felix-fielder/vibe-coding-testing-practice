import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminPage } from './AdminPage';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as AuthContextModule from '../context/AuthContext';

vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

const renderAdminPage = () => {
    return render(
        <MemoryRouter initialEntries={['/admin']}>
            <Routes>
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/dashboard" element={<div data-testid="dashboard-page">Dashboard</div>} />
                <Route path="/login" element={<div data-testid="login-page">Login Page</div>} />
            </Routes>
        </MemoryRouter>
    );
};

describe('AdminPage', () => {
    const mockLogout = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('前端元素', () => {
        it('畫面初始渲染包含必要元素 (Admin 角色)', () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                user: { id: '1', username: 'admin', email: 'admin@test.com', role: 'admin' },
                logout: mockLogout,
            } as any);

            renderAdminPage();

            expect(screen.getByRole('heading', { name: '🛠️ 管理後台' })).toBeInTheDocument();
            expect(screen.getByText('管理員')).toBeInTheDocument();
            expect(screen.getByText('管理員專屬頁面')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登出' })).toBeInTheDocument();
            expect(screen.getByRole('link', { name: '← 返回' })).toHaveAttribute('href', '/dashboard');
        });

        it('畫面初始渲染包含必要元素 (一般用戶角色)', () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                user: { id: '2', username: 'user', email: 'user@test.com', role: 'user' },
                logout: mockLogout,
            } as any);

            renderAdminPage();

            expect(screen.getByText('一般用戶')).toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('點擊登出按鈕', async () => {
            vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
                user: { id: '1', username: 'admin', email: 'admin@test.com', role: 'admin' },
                logout: mockLogout,
            } as any);

            renderAdminPage();
            const user = userEvent.setup();

            await user.click(screen.getByRole('button', { name: '登出' }));

            expect(mockLogout).toHaveBeenCalled();
            expect(screen.getByTestId('login-page')).toBeInTheDocument();
        });
    });
});
