import { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, InputNumber,
  message, Space, Tabs, Tag, Card, Row, Col,
} from 'antd';
import { PlusOutlined, UserAddOutlined } from '@ant-design/icons';
import { getClasses, createClass, registerStudent, getStudents } from '../services/api';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_LABELS = {
  mon: 'Thứ 2',
  tue: 'Thứ 3',
  wed: 'Thứ 4',
  thu: 'Thứ 5',
  fri: 'Thứ 6',
  sat: 'Thứ 7',
  sun: 'Chủ nhật',
};

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [registerModal, setRegisterModal] = useState({ open: false, classItem: null });
  const [selectedDay, setSelectedDay] = useState(null);
  const [form] = Form.useForm();
  const [registerForm] = Form.useForm();

  const fetchClasses = async (day) => {
    setLoading(true);
    try {
      const res = await getClasses(day);
      setClasses(res.data);
    } catch {
      message.error('Không thể tải danh sách lớp');
    }
    setLoading(false);
  };

  const fetchStudents = async () => {
    try {
      const res = await getStudents();
      setStudents(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchClasses(selectedDay);
    fetchStudents();
  }, [selectedDay]);

  const handleCreate = async (values) => {
    try {
      await createClass(values);
      message.success('Tạo lớp thành công');
      setCreateModal(false);
      form.resetFields();
      fetchClasses(selectedDay);
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tạo lớp');
    }
  };

  const handleRegister = async (values) => {
    try {
      await registerStudent(registerModal.classItem.id, values.student_id);
      message.success('Đăng ký thành công');
      setRegisterModal({ open: false, classItem: null });
      registerForm.resetFields();
      fetchClasses(selectedDay);
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi đăng ký');
    }
  };

  const groupedByDay = DAYS.reduce((acc, day) => {
    acc[day] = classes.filter((c) => c.day_of_week === day);
    return acc;
  }, {});

  const tabItems = DAYS.map((day) => ({
    key: day,
    label: DAY_LABELS[day],
    children: (
      <Row gutter={[16, 16]}>
        {groupedByDay[day].length === 0 ? (
          <Col span={24}><p style={{ color: '#999' }}>Không có lớp nào</p></Col>
        ) : (
          groupedByDay[day].map((cls) => (
            <Col xs={24} sm={12} md={8} key={cls.id}>
              <Card
                title={cls.name}
                extra={
                  <Button
                    size="small"
                    type="primary"
                    icon={<UserAddOutlined />}
                    onClick={() => setRegisterModal({ open: true, classItem: cls })}
                  >
                    Đăng ký
                  </Button>
                }
              >
                <p><strong>Môn:</strong> {cls.subject}</p>
                <p><strong>Giờ:</strong> {cls.time_slot}</p>
                <p><strong>GV:</strong> {cls.teacher_name}</p>
                <p>
                  <strong>Sĩ số:</strong>{' '}
                  <Tag color={((cls.registrations?.length || 0)) >= cls.max_students ? 'red' : 'green'}>
                    {(cls.registrations?.length || 0)}/{cls.max_students}
                  </Tag>
                </p>
              </Card>
            </Col>
          ))
        )}
      </Row>
    ),
  }));

  const columns = [
    { title: 'STT', key: 'stt', width: 60, render: (_, __, index) => index + 1 },
    { title: 'Tên lớp', dataIndex: 'name', key: 'name' },
    { title: 'Môn học', dataIndex: 'subject', key: 'subject' },
    { title: 'Ngày', dataIndex: 'day_of_week', key: 'day_of_week', render: (v) => DAY_LABELS[v] || v },
    { title: 'Giờ học', dataIndex: 'time_slot', key: 'time_slot' },
    { title: 'Giáo viên', dataIndex: 'teacher_name', key: 'teacher_name' },
    {
      title: 'Sĩ số',
      key: 'capacity',
      render: (_, r) => (
        <Tag color={((r.registrations?.length || 0)) >= r.max_students ? 'red' : 'green'}>
          {(r.registrations?.length || 0)}/{r.max_students}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Button
          icon={<UserAddOutlined />}
          onClick={() => setRegisterModal({ open: true, classItem: record })}
          disabled={((record.registrations?.length || 0)) >= record.max_students}
        >
          Đăng ký HS
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <h3 style={{ margin: 0 }}>Quản lý Lớp học</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModal(true)}>
          Tạo lớp mới
        </Button>
      </Space>

      <Tabs
        defaultActiveKey="all"
        items={[
          {
            key: 'all',
            label: 'Tất cả',
            children: <Table columns={columns} dataSource={classes} rowKey="id" loading={loading} />,
          },
          {
            key: 'weekly',
            label: 'Theo tuần',
            children: <Tabs items={tabItems} />,
          },
        ]}
        onChange={(key) => setSelectedDay(key === 'all' ? null : undefined)}
      />

      <Modal
        title="Tạo lớp mới"
        open={createModal}
        onCancel={() => { setCreateModal(false); form.resetFields(); }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="Tên lớp" rules={[{ required: true }]}>
            <Input placeholder="VD: Toán nâng cao K10" />
          </Form.Item>
          <Form.Item name="subject" label="Môn học" rules={[{ required: true }]}>
            <Input placeholder="VD: Toán, Lý, Anh" />
          </Form.Item>
          <Form.Item name="day_of_week" label="Ngày trong tuần" rules={[{ required: true }]}>
            <Select options={DAYS.map((d) => ({ value: d, label: DAY_LABELS[d] }))} />
          </Form.Item>
          <Form.Item name="time_slot" label="Khung giờ" rules={[{ required: true }]}>
            <Input placeholder="VD: 08:00-09:30" />
          </Form.Item>
          <Form.Item name="teacher_name" label="Giáo viên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="max_students" label="Sĩ số tối đa" rules={[{ required: true }]}>
            <InputNumber min={1} max={100} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Đăng ký học sinh vào lớp: ${registerModal.classItem?.name || ''}`}
        open={registerModal.open}
        onCancel={() => { setRegisterModal({ open: false, classItem: null }); registerForm.resetFields(); }}
        onOk={() => registerForm.submit()}
      >
        <Form form={registerForm} layout="vertical" onFinish={handleRegister}>
          <Form.Item name="student_id" label="Chọn học sinh" rules={[{ required: true, message: 'Chọn học sinh' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={students.map((s) => ({ value: s.id, label: `${s.name} (Lớp ${s.current_grade})` }))}
              placeholder="Tìm và chọn học sinh"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
