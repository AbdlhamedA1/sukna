import { App, Button, Card, Form, Input, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { clearSessionUser, selectCurrentUser } from '../features/auth/authSlice';
import { displayName } from '../components/AdminLayout';
import { apiSlice } from '../services/apiSlice';
import { useT } from '../lib/i18n';
import {
  useChangePasswordMutation,
  useUpdateProfileMutation,
  useMeQuery,
} from '../services/authApi';

const { Title } = Typography;

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export function AccountPage() {
  const t = useT();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const storeUser = useAppSelector(selectCurrentUser);
  const { data } = useMeQuery();
  const [changePassword, { isLoading: changing }] = useChangePasswordMutation();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const { message } = App.useApp();
  const [form] = Form.useForm<PasswordForm>();

  const user = storeUser ?? data?.data.user ?? null;

  async function leave(text: string) {
    dispatch(clearSessionUser());
    dispatch(apiSlice.util.resetApiState());
    message.success(text);
    navigate('/login', { replace: true });
  }

  async function onChangePassword(values: PasswordForm) {
    try {
      await changePassword(values).unwrap();
      await leave('Password changed. Please sign in again.');
    } catch (error) {
      message.error(
        (error as { data?: { message?: string } })?.data?.message ?? t('Could not change password.'),
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <Title level={3} className="!mb-1 !text-brand-primary">{t('Account')}</Title>
      <p className="mb-6 text-sm text-brand-muted">{displayName(user)}</p>
      <Card title={t('Display name')} className="mb-4 border-brand-border">
        <Form layout="vertical" initialValues={{ fullName: user?.fullName }} key={user?.fullName} requiredMark={false}
          onFinish={async (v: { fullName: string }) => {
            try {
              await updateProfile({ fullName: v.fullName }).unwrap();
              message.success(t('Name saved.'));
            } catch {
              message.error(t('Could not save the name.'));
            }
          }}>
          <Form.Item name="fullName" label={t('Name shown in the dashboard')} extra={t('Your email is still what you sign in with.')} rules={[{ required: true }, { min: 3 }]}>
            <Input />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={saving}>{t('Save name')}</Button>
        </Form>
      </Card>
      <Card title={t('Change password')} className="border-brand-border">
            <Form<PasswordForm> form={form} layout="vertical" onFinish={onChangePassword} requiredMark={false}>
              <Form.Item name="currentPassword" label={t('Current password')} rules={[{ required: true }]}>
                <Input.Password autoComplete="current-password" />
              </Form.Item>
              <Form.Item
                name="newPassword"
                label={t('New password')}
                extra={t('At least 8 characters with upper case, lower case and a number.')}
                rules={[
                  { required: true },
                  { min: 8 },
                  { pattern: /[a-z]/, message: t('Needs a lowercase letter.') },
                  { pattern: /[A-Z]/, message: t('Needs an uppercase letter.') },
                  { pattern: /[0-9]/, message: t('Needs a number.') },
                ]}
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>
              <Form.Item
                name="confirmNewPassword"
                label={t('Confirm new password')}
                dependencies={['newPassword']}
                rules={[
                  { required: true },
                  ({ getFieldValue }) => ({
                    validator: (_, v) =>
                      !v || getFieldValue('newPassword') === v
                        ? Promise.resolve()
                        : Promise.reject(new Error('Passwords do not match.')),
                  }),
                ]}
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={changing}>
                {t('Update password')}
              </Button>
            </Form>
          </Card>
    </div>
  );
}
