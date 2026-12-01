import { PlusOutlined } from '@ant-design/icons';
import { App as AntApp, Button, Form, Input, Modal, Select, Switch, Table, Tag } from 'antd';
import { useState } from 'react';

import {
  errMsg,
  useGetLandmarksQuery,
  useSaveLandmarkMutation,
  type LandmarkItem,
} from '../services/adminApi';
import { useT } from '../lib/i18n';

export function LandmarksPage() {
  const t = useT();
  const { message } = AntApp.useApp();
  const { data = [], isLoading } = useGetLandmarksQuery();
  const [save, { isLoading: saving }] = useSaveLandmarkMutation();
  const [open, setOpen] = useState<LandmarkItem | 'new' | null>(null);
  const [form] = Form.useForm();

  async function onFinish(v: { name: string; type: string; mapsUrl?: string }) {
    try {
      await save({ id: open && open !== 'new' ? open._id : undefined, ...v }).unwrap();
      message.success(t('Landmark saved.'));
      setOpen(null);
    } catch (e) {
      message.error(errMsg(e, t('Could not save the landmark.')));
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">{t('Landmarks')}</h1>
          <p className="text-sm text-brand-muted">
            {t('University gates and other places. Each apartment page shows its distance to the nearest ones. Paste the Google Maps link of the exact gate.')}
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setOpen('new');
            form.resetFields();
            form.setFieldsValue({ type: 'university_gate' });
          }}
        >
          {t('Add landmark')}
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        scroll={{ x: 500 }}
        locale={{ emptyText: 'No landmarks yet. Add the university gate to show distances on listings.' }}
        columns={[
          { title: t('Name'), dataIndex: 'name' },
          { title: t('Type'), dataIndex: 'type', render: (ty: string) => <Tag>{ty === 'university_gate' ? t('University gate') : t('Other')}</Tag> },
          { title: t('Coordinates'), render: (_, l: LandmarkItem) => `${l.lat.toFixed(5)}, ${l.lng.toFixed(5)}` },
          {
            title: t('Active'),
            render: (_, l: LandmarkItem) => (
              <Switch checked={l.isActive} onChange={(c) => save({ id: l._id, isActive: c })} />
            ),
          },
          {
            title: '',
            render: (_, l: LandmarkItem) => (
              <Button
                onClick={() => {
                  setOpen(l);
                  form.setFieldsValue({ name: l.name, type: l.type, mapsUrl: undefined });
                }}
              >
                {t('Edit')}
              </Button>
            ),
          },
        ]}
      />
      <Modal
        title={open === 'new' ? t('Add landmark') : t('Edit landmark')}
        open={!!open}
        onCancel={() => setOpen(null)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={t('Save')}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item name="name" label={t('Name')} rules={[{ required: true, min: 3 }]}>
            <Input placeholder={t('South Valley University, main gate')} />
          </Form.Item>
          <Form.Item name="type" label={t('Type')} rules={[{ required: true }]}>
            <Select options={[{ value: 'university_gate', label: t('University gate') }, { value: 'other', label: t('Other') }]} />
          </Form.Item>
          <Form.Item
            name="mapsUrl"
            label={t('Google Maps link')}
            extra={open === 'new' ? undefined : 'Leave empty to keep the current location.'}
            rules={[{ required: open === 'new', type: 'url' }]}
          >
            <Input placeholder="https://maps.app.goo.gl/..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
