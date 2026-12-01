import { PlusOutlined } from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Table,
  Tag, Image } from 'antd';
import { useState } from 'react';

import {
  useCreateApartmentMutation,
  useUpdateApartmentMutation,
  useDeleteApartmentMutation,
  useGetAdminApartmentsQuery,
  useRenewApartmentMutation,
  useUpdateApartmentAvailabilityMutation,
  useUpdateApartmentStatusMutation,
  type ApartmentAdminItem,
  type ListingStatus,
} from '../services/apartmentsApi';
import { useGetPackagesQuery } from '../services/adminApi';
import { useGetAdminBuildingsQuery } from '../services/buildingsApi';

const STATUS_COLOR: Record<ListingStatus, string> = {
  pending: 'gold',
  published: 'green',
  rejected: 'red',
  unpublished: 'default',
};

export function ApartmentsPage() {
  const { message } = AntApp.useApp();
  const [statusFilter, setStatusFilter] = useState<ListingStatus | undefined>(undefined);
  const { data: apartments = [], isLoading } = useGetAdminApartmentsQuery(statusFilter);
  const { data: buildings = [] } = useGetAdminBuildingsQuery();
  const [createApartment, { isLoading: creating }] = useCreateApartmentMutation();
  const [updateApartment, { isLoading: updating }] = useUpdateApartmentMutation();
  const [editing, setEditing] = useState<ApartmentAdminItem | null>(null);
  const { data: allPackages = [] } = useGetPackagesQuery();
  const packages = allPackages.filter((p) => p.isActive);
  const [renewApartment] = useRenewApartmentMutation();
  const [updateStatus] = useUpdateApartmentStatusMutation();
  const [updateAvailability] = useUpdateApartmentAvailabilityMutation();
  const [deleteApartment] = useDeleteApartmentMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const selectedPackageId = Form.useWatch('packageId', form);
  const selectedPackage = packages.find((p) => p._id === selectedPackageId);

  async function setStatus(id: string, listingStatus: ListingStatus, rejectionReason = '') {
    try {
      await updateStatus({ id, listingStatus, rejectionReason }).unwrap();
      message.success(`Listing ${listingStatus}.`);
    } catch {
      message.error('Status update failed.');
    }
  }

  function optionalNumber(v: unknown): number | null {
    return v === undefined || v === null || v === '' ? null : Number(v);
  }

  function openEdit(a: ApartmentAdminItem) {
    setEditing(a);
    form.setFieldsValue({
      buildingId: a.buildingId?._id,
      packageId: a.packageId?._id ?? undefined,
      title: a.title,
      titleAr: a.titleAr ?? '',
      description: a.description,
      descriptionAr: a.descriptionAr ?? '',
      rentalPrice: a.rentalPrice,
      priceUnit: a.priceUnit ?? 'month',
      depositAmount: a.depositAmount,
      rentalType: a.rentalType,
      bedrooms: a.bedrooms ?? undefined,
      bathrooms: a.bathrooms ?? undefined,
      floor: a.floor ?? undefined,
      furnishedStatus: a.furnishedStatus ?? undefined,
      images: (a.images ?? []).join('\n'),
      ownerName: a.ownerName,
      ownerPhone: a.ownerPhone,
    });
    setModalOpen(true);
  }

  function openCreate() {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  }

  async function onSave(values: Record<string, unknown>) {
    const imageLines = String(values.images ?? '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const unchangedImages =
      editing && editing.images?.length === imageLines.length && editing.images.every((u, i) => u === imageLines[i]);
    const body = {
        buildingId: String(values.buildingId),
        packageId: values.packageId ? String(values.packageId) : null,
        title: String(values.title),
        description: String(values.description),
        titleAr: values.titleAr ? String(values.titleAr) : '',
        descriptionAr: values.descriptionAr ? String(values.descriptionAr) : '',
        rentalPrice: Number(values.rentalPrice),
        priceUnit: (values.priceUnit as 'month' | 'term' | 'bed') ?? 'month',
        depositAmount: values.depositAmount ? Number(values.depositAmount) : undefined,
        rentalType: values.rentalType as ApartmentAdminItem['rentalType'],
        bedrooms: optionalNumber(values.bedrooms),
        bathrooms: optionalNumber(values.bathrooms),
        floor: optionalNumber(values.floor),
        furnishedStatus: (values.furnishedStatus as ApartmentAdminItem['furnishedStatus']) ?? null,
        images: imageLines,
        imagePublicIds:
          unchangedImages && editing?.imagePublicIds?.length === imageLines.length
            ? editing.imagePublicIds
            : imageLines.map(() => 'manual'),
        ownerName: String(values.ownerName),
        ownerPhone: String(values.ownerPhone),
    };
    try {
      if (editing) {
        await updateApartment({ id: editing._id, ...body }).unwrap();
        message.success('Apartment updated.');
      } else {
        await createApartment(body).unwrap();
        message.success('Apartment created and live on the website.');
      }
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
    } catch {
      message.error(editing ? 'Could not save the apartment. Check the fields.' : 'Could not create the apartment. Check the fields.');
    }
  }

  const columns = [
    {
      title: 'Listing',
      key: 'title',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex items-center gap-3">
          {a.images[0] ? (
            <Image src={a.images[0]} alt="" width={56} height={40} className="rounded object-cover" style={{ objectFit: 'cover', borderRadius: 4 }} />
          ) : null}
          <div>
            <div className="font-semibold">{a.title}</div>
            <div className="text-xs text-brand-muted">
              {a.buildingId?.name} - EGP {a.rentalPrice.toLocaleString()}/{a.priceUnit === 'term' ? 'term' : a.priceUnit === 'bed' ? 'bed' : 'mo'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Specs',
      key: 'specs',
      render: (_: unknown, a: ApartmentAdminItem) =>
        [
          a.bedrooms ? `${a.bedrooms} bd` : '',
          a.bathrooms ? `${a.bathrooms} ba` : '',
          a.floor !== null && a.floor !== undefined ? `floor ${a.floor}` : (a.floorNote ?? ''),
        ]
          .filter(Boolean)
          .join(' / ') || '-',
    },
    {
      title: 'Owner',
      key: 'owner',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div>
          <div>{a.ownerName}</div>
          <div className="text-xs text-brand-muted" dir="ltr">
            {a.ownerPhone}
          </div>
        </div>
      ),
    },
    {
      title: 'Package',
      key: 'package',
      render: (_: unknown, a: ApartmentAdminItem) =>
        !a.packageId ? (
          <span className="text-brand-muted">No package</span>
        ) : (
          <div>
            <div className="font-semibold">{a.packageId.nameEn} / {a.packageId.nameAr}</div>
            <div className={`text-xs ${a.isExpired ? 'text-red-600' : 'text-brand-muted'}`}>
              {a.expiresAt
                ? `${a.isExpired ? 'Expired' : 'Ends'} ${new Date(a.expiresAt).toLocaleDateString('en-GB')}`
                : 'No expiry (remove manually)'}
            </div>
          </div>
        ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex flex-col gap-1">
          {a.isExpired ? <Tag color="red">expired (hidden)</Tag> : null}
          <Tag color={STATUS_COLOR[a.listingStatus]}>{a.listingStatus}</Tag>
          <Tag color={a.availabilityStatus === 'available' ? 'blue' : 'purple'}>
            {a.availabilityStatus}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex flex-wrap gap-2">
          {a.packageId && (
            <Popconfirm
              title={`Renew with ${a.packageId.nameEn}? The period restarts now and the listing is published.`}
              onConfirm={() =>
                renewApartment({ id: a._id })
                  .unwrap()
                  .then(() => message.success('Listing renewed.'))
                  .catch(() => message.error('Renew failed.'))
              }
            >
              <Button size="small" type={a.isExpired ? 'primary' : 'default'}>Renew</Button>
            </Popconfirm>
          )}
          {a.listingStatus !== 'published' && (
            <Button size="small" type="primary" onClick={() => setStatus(a._id, 'published')}>
              Publish
            </Button>
          )}
          {a.listingStatus === 'published' && (
            <Button size="small" onClick={() => setStatus(a._id, 'unpublished')}>
              Unpublish
            </Button>
          )}
          {a.listingStatus === 'pending' && (
            <Popconfirm
              title="Reject this listing?"
              onConfirm={() => setStatus(a._id, 'rejected', 'Rejected by admin review.')}
            >
              <Button size="small" danger>
                Reject
              </Button>
            </Popconfirm>
          )}
          <Button size="small" onClick={() => openEdit(a)}>
            Edit
          </Button>
          <Button
            size="small"
            onClick={() =>
              updateAvailability({
                id: a._id,
                availabilityStatus: a.availabilityStatus === 'available' ? 'rented' : 'available',
              })
                .unwrap()
                .then(() => message.success('Availability updated.'))
                .catch(() => message.error('Availability update failed.'))
            }
          >
            Mark {a.availabilityStatus === 'available' ? 'rented' : 'available'}
          </Button>
          <Popconfirm
            title="Delete this apartment?"
            onConfirm={() =>
              deleteApartment(a._id)
                .unwrap()
                .then(() => message.success('Apartment deleted.'))
                .catch(() => message.error('Delete failed.'))
            }
          >
            <Button size="small" danger>
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <main className="mx-auto min-h-screen w-[95%] max-w-container px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-primary">Apartments</h1>
        <div className="flex gap-2">
          <Select
            allowClear
            placeholder="All statuses"
            style={{ minWidth: 160 }}
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
            options={(['pending', 'published', 'rejected', 'unpublished'] as const).map((s) => ({
              value: s,
              label: s,
            }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openCreate()}>
            Add apartment
          </Button>
        </div>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={apartments}
        columns={columns}
        pagination={{ pageSize: 10 }}
        scroll={{ x: true }}
      />

      <Modal
        title={editing ? 'Edit apartment' : 'Add apartment'}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onOk={() => form.submit()}
        confirmLoading={creating || updating}
        okText={editing ? 'Save' : 'Create'}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onSave} preserve={false}>
          <Form.Item name="buildingId" label="Building" rules={[{ required: true }]}>
            <Select
              options={buildings.map((b) => ({ value: b._id, label: b.name }))}
              placeholder="Select building"
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
          <Form.Item
            name="packageId"
            label="Package"
            extra={
              !selectedPackage
                ? 'No package: the listing never expires.'
                : selectedPackage.durationDays
                  ? `Ends on ${new Date(Date.now() + selectedPackage.durationDays * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} (${selectedPackage.durationDays} days from now). Hidden from the website after that.`
                  : 'No expiry. You remove this listing manually.'
            }
          >
            <Select
              allowClear
              placeholder="Choose a package (optional)"
              options={packages.map((p) => ({
                value: p._id,
                label: `${p.nameEn} / ${p.nameAr} - ${p.price} EGP${p.durationDays ? ` - ${p.durationDays} days` : ' - no expiry'}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true, min: 5 }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, min: 20 }]}
          >
            <Input.TextArea rows={3} maxLength={3000} />
          </Form.Item>
          <Form.Item name="titleAr" label="Title in Arabic (optional)">
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="descriptionAr" label="Description in Arabic (optional)">
            <Input.TextArea rows={3} maxLength={3000} dir="rtl" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="rentalPrice" label="Price (EGP)" rules={[{ required: true }]}>
              <InputNumber min={100} max={500000} className="w-full" />
            </Form.Item>
            <Form.Item name="priceUnit" label="Price per" initialValue="month">
              <Select
                options={[
                  { value: 'month', label: 'Month' },
                  { value: 'term', label: 'Academic term' },
                  { value: 'bed', label: 'Bed (per month)' },
                ]}
              />
            </Form.Item>
            <Form.Item name="depositAmount" label="Deposit (EGP, optional)">
              <InputNumber min={0} max={500000} className="w-full" />
            </Form.Item>
            <Form.Item
              name="rentalType"
              label="Rental type"
              initialValue="entire"
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'entire', label: 'Entire place' },
                  { value: 'shared', label: 'Shared' },
                  { value: 'private_room', label: 'Private room' },
                ]}
              />
            </Form.Item>
            <Form.Item name="bedrooms" label="Bedrooms (optional)">
              <InputNumber min={1} max={15} className="w-full" />
            </Form.Item>
            <Form.Item name="bathrooms" label="Bathrooms (optional)">
              <InputNumber min={1} max={10} className="w-full" />
            </Form.Item>
            <Form.Item name="floor" label="Floor (optional)">
              <InputNumber min={-2} max={50} className="w-full" />
            </Form.Item>
            <Form.Item
              name="furnishedStatus"
              label="Furnished (optional)"
            >
              <Select
                allowClear
                options={[
                  { value: 'furnished', label: 'Furnished' },
                  { value: 'semi_furnished', label: 'Semi-furnished' },
                  { value: 'unfurnished', label: 'Unfurnished' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item
            name="images"
            label="Image URLs (one per line)"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} placeholder="https://..." />
          </Form.Item>
          <Form.Item name="ownerName" label="Owner name" rules={[{ required: true, min: 2 }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="ownerPhone"
            label="Owner phone (Egyptian mobile)"
            rules={[{ required: true }]}
          >
            <Input placeholder="01xxxxxxxxx" dir="ltr" />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
