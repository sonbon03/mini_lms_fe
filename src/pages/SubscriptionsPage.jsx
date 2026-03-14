import { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, DatePicker, InputNumber,
  message, Space, Tag, Progress, Select,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, EyeOutlined } from '@ant-design/icons';
import {
  getSubscriptions, createSubscription, getSubscription, useSession, getStudents,
} from '../services/api';
import dayjs from 'dayjs';

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, data: null });
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subRes, stuRes] = await Promise.all([getSubscriptions(), getStudents()]);
      setSubscriptions(subRes.data);
      setStudents(stuRes.data);
    } catch {
      message.error('Không thể tải dữ liệu');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (values) => {
    try {
      const payload = {
        ...values,
        expiry_date: values.expiry_date?.format('YYYY-MM-DD'),
      };
      await createSubscription(payload);
      message.success('Tạo gói học thành công');
      setCreateModal(false);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tạo gói học');
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await getSubscription(id);
      setDetailModal({ open: true, data: res.data });
    } catch {
      message.error('Không thể tải chi tiết');
    }
  };

  const handleUseSession = async (id) => {
    try {
      await useSession(id);
      message.success('Đã đánh dấu sử dụng 1 buổi');
      fetchData();
      if (detailModal.data?.id === id) {
        handleViewDetail(id);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi sử dụng buổi học');
    }
  };

  const getStatusTag = (record) => {
    const now = dayjs();
    const expiry = dayjs(record.expiry_date);
    if (record.used_sessions >= record.total_sessions) {
      return <Tag color="red">Hết buổi</Tag>;
    }
    if (expiry.isBefore(now)) {
      return <Tag color="orange">Hết hạn</Tag>;
    }
    return <Tag color="green">Còn hiệu lực</Tag>;
  };

  const columns = [
    { title: 'STT', key: 'stt', width: 60, render: (_, __, index) => index + 1 },
    { title: 'Gói học', dataIndex: 'package_name', key: 'package_name' },
    {
      title: 'Học sinh',
      key: 'student',
      render: (_, r) => r.student?.name || `ID: ${r.student_id}`,
    },
    { title: 'Hạn sử dụng', dataIndex: 'expiry_date', key: 'expiry_date' },
    {
      title: 'Buổi học',
      key: 'sessions',
      render: (_, r) => (
        <Space>
          <Progress
            percent={Math.round((r.used_sessions / r.total_sessions) * 100)}
            size="small"
            style={{ width: 100 }}
          />
          <span>{r.used_sessions}/{r.total_sessions}</span>
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_, r) => getStatusTag(r),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button icon={<EyeOutlined />} onClick={() => handleViewDetail(record.id)} size="small">
            Chi tiết
          </Button>
          <Button
            icon={<MinusCircleOutlined />}
            onClick={() => handleUseSession(record.id)}
            size="small"
            danger
            disabled={record.used_sessions >= record.total_sessions}
          >
            Dùng 1 buổi
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <h3 style={{ margin: 0 }}>Quản lý Gói học (Subscription)</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModal(true)}>
          Tạo gói học
        </Button>
      </Space>

      <Table columns={columns} dataSource={subscriptions} rowKey="id" loading={loading} />

      <Modal
        title="Tạo gói học mới"
        open={createModal}
        onCancel={() => { setCreateModal(false); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="student_id" label="Học sinh" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={students.map((s) => ({ value: s.id, label: `${s.name} (Lớp ${s.current_grade})` }))}
              placeholder="Chọn học sinh"
            />
          </Form.Item>
          <Form.Item name="package_name" label="Tên gói" rules={[{ required: true }]}>
            <Input placeholder="VD: Gói 20 buổi Toán" />
          </Form.Item>
          <Form.Item name="expiry_date" label="Ngày hết hạn" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="total_sessions" label="Tổng số buổi" rules={[{ required: true }]}>
            <InputNumber min={1} max={200} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Chi tiết Gói học"
        open={detailModal.open}
        onCancel={() => setDetailModal({ open: false, data: null })}
        footer={null}
      >
        {detailModal.data && (
          <div>
            <p><strong>ID:</strong> {detailModal.data.id}</p>
            <p><strong>Gói:</strong> {detailModal.data.package_name}</p>
            <p><strong>Học sinh:</strong> {detailModal.data.student?.name || detailModal.data.student_id}</p>
            <p><strong>Hạn sử dụng:</strong> {detailModal.data.expiry_date}</p>
            <p>
              <strong>Buổi đã dùng:</strong> {detailModal.data.used_sessions} / {detailModal.data.total_sessions}
            </p>
            <Progress
              percent={Math.round((detailModal.data.used_sessions / detailModal.data.total_sessions) * 100)}
              status={detailModal.data.used_sessions >= detailModal.data.total_sessions ? 'exception' : 'active'}
            />
            <div style={{ marginTop: 16 }}>{getStatusTag(detailModal.data)}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
