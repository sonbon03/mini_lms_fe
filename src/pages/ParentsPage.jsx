import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Space } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { getParents, createParent, getParent } from '../services/api';

export default function ParentsPage() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, data: null });
  const [form] = Form.useForm();

  const fetchParents = async () => {
    setLoading(true);
    try {
      const res = await getParents();
      setParents(res.data);
    } catch {
      message.error('Không thể tải danh sách phụ huynh');
    }
    setLoading(false);
  };

  useEffect(() => { fetchParents(); }, []);

  const handleCreate = async (values) => {
    try {
      await createParent(values);
      message.success('Tạo phụ huynh thành công');
      setModalOpen(false);
      form.resetFields();
      fetchParents();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tạo phụ huynh');
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await getParent(id);
      setDetailModal({ open: true, data: res.data });
    } catch {
      message.error('Không thể tải chi tiết');
    }
  };

  const columns = [
    { title: 'STT', key: 'stt', width: 80, render: (_, __, index) => index + 1 },
    { title: 'Họ tên', dataIndex: 'name', key: 'name' },
    { title: 'Số điện thoại', dataIndex: 'phone', key: 'phone' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Button icon={<EyeOutlined />} onClick={() => handleViewDetail(record.id)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <h3 style={{ margin: 0 }}>Danh sách Phụ huynh</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Thêm phụ huynh
        </Button>
      </Space>

      <Table columns={columns} dataSource={parents} rowKey="id" loading={loading} />

      <Modal
        title="Thêm phụ huynh mới"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="Họ tên" rules={[{ required: true, message: 'Nhập họ tên' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Nhập SĐT' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Email không hợp lệ' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Chi tiết Phụ huynh"
        open={detailModal.open}
        onCancel={() => setDetailModal({ open: false, data: null })}
        footer={null}
      >
        {detailModal.data && (
          <div>
            <p><strong>ID:</strong> {detailModal.data.id}</p>
            <p><strong>Họ tên:</strong> {detailModal.data.name}</p>
            <p><strong>SĐT:</strong> {detailModal.data.phone}</p>
            <p><strong>Email:</strong> {detailModal.data.email}</p>
            {detailModal.data.students && detailModal.data.students.length > 0 && (
              <>
                <h4>Học sinh:</h4>
                <ul>
                  {detailModal.data.students.map((s) => (
                    <li key={s.id}>{s.name} - Lớp {s.current_grade}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
