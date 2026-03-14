import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, message, Space, Tag } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { getStudents, createStudent, getStudent, getParents } from '../services/api';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, data: null });
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, parentsRes] = await Promise.all([getStudents(), getParents()]);
      setStudents(studentsRes.data);
      setParents(parentsRes.data);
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
        dob: values.dob?.format('YYYY-MM-DD'),
      };
      await createStudent(payload);
      message.success('Tạo học sinh thành công');
      setModalOpen(false);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tạo học sinh');
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await getStudent(id);
      setDetailModal({ open: true, data: res.data });
    } catch {
      message.error('Không thể tải chi tiết');
    }
  };

  const columns = [
    { title: 'STT', key: 'stt', width: 80, render: (_, __, index) => index + 1 },
    { title: 'Họ tên', dataIndex: 'name', key: 'name' },
    { title: 'Ngày sinh', dataIndex: 'dob', key: 'dob' },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      render: (v) => <Tag color={v === 'male' ? 'blue' : 'pink'}>{v === 'male' ? 'Nam' : 'Nữ'}</Tag>,
    },
    { title: 'Khối lớp', dataIndex: 'current_grade', key: 'current_grade' },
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
        <h3 style={{ margin: 0 }}>Danh sách Học sinh</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Thêm học sinh
        </Button>
      </Space>

      <Table columns={columns} dataSource={students} rowKey="id" loading={loading} />

      <Modal
        title="Thêm học sinh mới"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="Họ tên" rules={[{ required: true, message: 'Nhập họ tên' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="dob" label="Ngày sinh" rules={[{ required: true, message: 'Chọn ngày sinh' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="gender" label="Giới tính" rules={[{ required: true, message: 'Chọn giới tính' }]}>
            <Select options={[{ value: 'male', label: 'Nam' }, { value: 'female', label: 'Nữ' }]} />
          </Form.Item>
          <Form.Item name="current_grade" label="Khối lớp" rules={[{ required: true, message: 'Nhập khối lớp' }]}>
            <Input placeholder="VD: 10, 11, 12" />
          </Form.Item>
          <Form.Item name="parent_id" label="Phụ huynh" rules={[{ required: true, message: 'Chọn phụ huynh' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={parents.map((p) => ({ value: p.id, label: `${p.name} (${p.phone})` }))}
              placeholder="Chọn phụ huynh"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Chi tiết Học sinh"
        open={detailModal.open}
        onCancel={() => setDetailModal({ open: false, data: null })}
        footer={null}
      >
        {detailModal.data && (
          <div>
            <p><strong>ID:</strong> {detailModal.data.id}</p>
            <p><strong>Họ tên:</strong> {detailModal.data.name}</p>
            <p><strong>Ngày sinh:</strong> {detailModal.data.dob}</p>
            <p><strong>Giới tính:</strong> {detailModal.data.gender === 'male' ? 'Nam' : 'Nữ'}</p>
            <p><strong>Khối lớp:</strong> {detailModal.data.current_grade}</p>
            {detailModal.data.parent && (
              <>
                <h4>Phụ huynh:</h4>
                <p>{detailModal.data.parent.name} - {detailModal.data.parent.phone}</p>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
