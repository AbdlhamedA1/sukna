import { PlusOutlined } from '@ant-design/icons';
import { App as AntApp, Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Table, Tag } from 'antd';
import { useState } from 'react';

import { useGetAdminApartmentsQuery } from '../services/apartmentsApi';
import { useFmt, useLabel, useT } from '../lib/i18n';
import { usePrefs } from '../components/AppProviders';
import {
  errMsg,
  useAssignOrderApartmentMutation,
  useCancelOrderMutation,
  useCreateOrderMutation,
  useGetOrdersQuery,
  useGetPackagesQuery,
  useSettleOrderMutation,
  type OrderItem,
} from '../services/adminApi';

const COLOR = { pending: 'orange', active: 'green', expired: 'default', cancelled: 'red' } as const;

export function OrdersPage() {
  const t = useT();
  const label = useLabel();
  const { lang } = usePrefs();
  const fmt = useFmt().date;
  const { message } = AntApp.useApp();
  const { data: orders = [], isLoading } = useGetOrdersQuery();
  const { data: packages = [] } = useGetPackagesQuery();
  const { data: apartments = [] } = useGetAdminApartmentsQuery();
  const [createOrder, { isLoading: creating }] = useCreateOrderMutation();
  const [cancelOrder] = useCancelOrderMutation();
  const [assignApartment, { isLoading: assigning }] = useAssignOrderApartmentMutation();
  const [settle, { isLoading: settling }] = useSettleOrderMutation();
  const [newOpen, setNewOpen] = useState(false);
  const [paying, setPaying] = useState<OrderItem | null>(null);
  const [assigningOrder, setAssigningOrder] = useState<OrderItem | null>(null);
  const [assignForm] = Form.useForm();
  const [newForm] = Form.useForm();
  const [payForm] = Form.useForm();

  async function onCreate(v: { apartmentId: string; packageId: string }) {
    try {
      await createOrder(v).unwrap();
      message.success(t('Order created with the current package price.'));
      setNewOpen(false);
      newForm.resetFields();
    } catch (e) {
      message.error(errMsg(e, t('Could not create the order.')));
    }
  }

  async function onAssign(v: { apartmentId: string }) {
    if (!assigningOrder) return;
    try {
      await assignApartment({ id: assigningOrder._id, apartmentId: v.apartmentId }).unwrap();
      message.success(t('Property assigned. You can settle the order now.'));
      setAssigningOrder(null);
    } catch (e) {
      message.error(errMsg(e, t('Could not assign the property.')));
    }
  }

  async function onSettle(v: { amountPaid: number; paymentMethod: string; externalTransactionRef?: string }) {
    if (!paying) return;
    try {
      await settle({ id: paying._id, ...v }).unwrap();
      message.success(t('Payment recorded. The ad is now active.'));
      setPaying(null);
    } catch (e) {
      message.error(errMsg(e, t('Could not record the payment.')));
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">{t('Advertising orders')}</h1>
          <p className="text-sm text-brand-muted">{t('Create an order, then settle it once the money arrives.')}</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setNewOpen(true)}>
          {t('New order')}
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={orders}
        scroll={{ x: 800 }}
        columns={[
          {
            title: t('Apartment'),
            render: (_, o: OrderItem) =>
              typeof o.apartmentId === 'string'
                ? o.apartmentId
                : (o.apartmentId?.title ?? <Tag color="orange">{t('Not assigned')}</Tag>),
          },
          {
            title: t('Owner'),
            render: (_, o: OrderItem) =>
              o.ownerName ? (
                <span>
                  {o.ownerName}
                  {o.ownerPhone ? <span className="text-brand-muted"> · {o.ownerPhone}</span> : null}
                  {o.propertyNote ? <div className="text-xs text-brand-muted">{o.propertyNote}</div> : null}
                </span>
              ) : (
                '-'
              ),
          },
          { title: t('Package'), render: (_, o: OrderItem) => (lang === 'ar' && (o.packageSnapshot as { nameAr?: string }).nameAr ? (o.packageSnapshot as { nameAr?: string }).nameAr : o.packageSnapshot.nameEn) },
          { title: t('Price (EGP)'), render: (_, o: OrderItem) => o.packageSnapshot.price },
          { title: t('Status'), render: (_, o: OrderItem) => <Tag color={COLOR[o.orderStatus]}>{label(o.orderStatus)}</Tag> },
          { title: t('Starts'), render: (_, o: OrderItem) => fmt(o.startDate) },
          { title: t('Ends'), render: (_, o: OrderItem) => fmt(o.endDate) },
          {
            title: '',
            render: (_, o: OrderItem) =>
              o.orderStatus === 'pending' ? (
                <div className="flex gap-2">
                  {o.apartmentId ? (
                    <Button
                      type="primary"
                      onClick={() => {
                        setPaying(o);
                        payForm.setFieldsValue({ amountPaid: o.packageSnapshot.price, paymentMethod: 'instapay' });
                      }}
                    >
                      {t('Settle')}
                    </Button>
                  ) : (
                    <Button type="primary" onClick={() => setAssigningOrder(o)}>
                      {t('Assign property')}
                    </Button>
                  )}
                  <Popconfirm title={t('Cancel this order?')} onConfirm={() => cancelOrder(o._id)}>
                    <Button danger>{t('Cancel')}</Button>
                  </Popconfirm>
                </div>
              ) : null,
          },
        ]}
        expandable={{
          rowExpandable: (o) => !!o.payment,
          expandedRowRender: (o) => (
            <div className="text-sm">
              {t('Paid')} {o.payment?.amountPaid} {t('EGP')} {t('via')} {label(o.payment?.paymentMethod)} {t('on')} {fmt(o.payment?.paidAt ?? null)}
              {o.payment?.externalTransactionRef ? `, ${t('ref')} ${o.payment.externalTransactionRef}` : ''}
            </div>
          ),
        }}
      />

      <Modal title={t('New order')} open={newOpen} onCancel={() => setNewOpen(false)} onOk={() => newForm.submit()} confirmLoading={creating} okText={t('Create')} destroyOnClose>
        <Form form={newForm} layout="vertical" onFinish={onCreate} requiredMark={false}>
          <Form.Item name="apartmentId" label={t('Apartment')} rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="label" options={apartments.filter((a) => a.listingStatus === 'published').map((a) => ({ value: a._id, label: a.title }))} />
          </Form.Item>
          <Form.Item name="packageId" label={t('Package')} rules={[{ required: true }]}>
            <Select options={packages.filter((p) => p.isActive).map((p) => ({ value: p._id, label: `${lang === 'ar' ? (p as { nameAr?: string }).nameAr ?? p.nameEn : p.nameEn} - ${p.price} ${t('EGP')}${p.durationDays ? ` / ${p.durationDays} ${t('days')}` : ''}` }))} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={t('Assign property')}
        open={!!assigningOrder}
        onCancel={() => setAssigningOrder(null)}
        onOk={() => assignForm.submit()}
        confirmLoading={assigning}
        okText={t('Assign')}
        destroyOnClose
      >
        <p className="mb-3 text-sm text-brand-muted">
          {assigningOrder?.ownerName ? `${assigningOrder.ownerName} asked for ${assigningOrder.packageSnapshot.nameEn}. ` : ''}
          Pick the apartment this order belongs to, then settle it when the payment arrives.
        </p>
        <Form form={assignForm} layout="vertical" onFinish={onAssign} requiredMark={false}>
          <Form.Item name="apartmentId" label={t('Apartment')} rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={apartments.filter((a) => a.listingStatus === 'published').map((a) => ({ value: a._id, label: a.title }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title={t('Settle payment')} open={!!paying} onCancel={() => setPaying(null)} onOk={() => payForm.submit()} confirmLoading={settling} okText={t('Record payment')} destroyOnClose>
        <p className="mb-3 text-sm text-brand-muted">
          The amount must equal the order price ({paying?.packageSnapshot.price} EGP).
        </p>
        <Form form={payForm} layout="vertical" onFinish={onSettle} requiredMark={false}>
          <Form.Item name="amountPaid" label={t('Amount (EGP)')} rules={[{ required: true }]}>
            <InputNumber min={0} className="!w-full" />
          </Form.Item>
          <Form.Item name="paymentMethod" label={t('Method')} rules={[{ required: true }]}>
            <Select options={[
              { value: 'instapay', label: t('InstaPay') },
              { value: 'vodafone_cash', label: t('Vodafone Cash') },
              { value: 'bank_transfer', label: t('Bank transfer') },
              { value: 'cash', label: t('Cash') },
            ]} />
          </Form.Item>
          <Form.Item name="externalTransactionRef" label={t('Receipt reference')}>
            <Input maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
