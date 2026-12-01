import { PlusOutlined } from '@ant-design/icons';
import { App as AntApp, Button, Form, Input, InputNumber, Modal, Select, Switch, Table, Tag } from 'antd';
import { useState } from 'react';

import {
  errMsg,
  useGetPackagesQuery,
  useSavePackageMutation,
  type PackageItem,
} from '../services/adminApi';
import { useT } from '../lib/i18n';

export function PackagesPage() {
  const t = useT();
  const { message } = AntApp.useApp();
  const { data = [], isLoading } = useGetPackagesQuery();
  const [save, { isLoading: saving }] = useSavePackageMutation();
  const [editing, setEditing] = useState<PackageItem | 'new' | null>(null);
  const [form] = Form.useForm();

  function openModal(p: PackageItem | 'new') {
    setEditing(p);
    form.resetFields();
    if (p !== 'new') form.setFieldsValue(p);
    else form.setFieldsValue({ isActive: true, isFeatured: false, displayOrder: 0, benefits: [] });
  }

  async function onFinish(values: Record<string, unknown>) {
    try {
      await save({ id: editing !== 'new' && editing ? editing._id : undefined, body: values }).unwrap();
      message.success(t('Package saved. Existing orders keep their original price.'));
      setEditing(null);
    } catch (e) {
      message.error(errMsg(e, t('Could not save the package.')));
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">{t('Advertising packages')}</h1>
          <p className="text-sm text-brand-muted">
            {t('Prices here are placeholders until you set real ones. Changing a price never alters existing orders.')}
          </p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('new')}>
          {t('New package')}
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={data}
        scroll={{ x: 700 }}
        pagination={false}
        columns={[
          { title: t('Name'), dataIndex: 'nameEn' },
          { title: t('Arabic name'), dataIndex: 'nameAr' },
          { title: t('Price (EGP)'), dataIndex: 'price' },
          { title: t('Days'), dataIndex: 'durationDays' },
          {
            title: t('Status'),
            render: (_, p: PackageItem) => (
              <>
                <Tag color={p.isActive ? 'green' : 'default'}>{p.isActive ? t('Active') : t('Hidden')}</Tag>
                {p.isFeatured && <Tag color="gold">{t('Highlighted')}</Tag>}
              </>
            ),
          },
          {
            title: '',
            render: (_, p: PackageItem) => <Button onClick={() => openModal(p)}>{t('Edit')}</Button>,
          },
        ]}
      />
      <Modal
        title={editing === 'new' ? t('New package') : t('Edit package')}
        open={!!editing}
        onCancel={() => setEditing(null)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={t('Save')}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item name="nameEn" label={t('Name (English)')} rules={[{ required: true, min: 3 }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nameAr" label={t('Name (Arabic)')} rules={[{ required: true, min: 3 }]}>
            <Input dir="rtl" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="price" label={t('Price (EGP)')} rules={[{ required: true }]}>
              <InputNumber min={0} className="!w-full" />
            </Form.Item>
            <Form.Item name="durationDays" label={t('Duration (days, optional)')}>
              <InputNumber min={1} max={365} precision={0} className="!w-full" />
            </Form.Item>
          </div>
          <Form.Item name="benefits" label={t('Benefits (type and press Enter)')}>
            <Select mode="tags" open={false} tokenSeparators={[',']} />
          </Form.Item>
          <Form.Item name="benefitsAr" label={t('Benefits in Arabic (type and press Enter)')}>
            <Select mode="tags" open={false} tokenSeparators={[',']} />
          </Form.Item>
          <div className="flex gap-6">
            <Form.Item name="isActive" label={t('Visible')} valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="isFeatured" label={t('Highlighted')} valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="displayOrder" label={t('Order')}>
              <InputNumber precision={0} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
