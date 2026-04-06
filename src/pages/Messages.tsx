import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Message, Profile } from '../lib/supabase';
import Layout from '../components/Layout';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Select from '../components/ui/Select';
import Loading from '../components/ui/Loading';
import { Mail, Send, Inbox, MailOpen, Plus } from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<(Message & { sender: Profile; receiver: Profile })[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [formData, setFormData] = useState({
    receiver_id: '',
    subject: '',
    content: '',
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    setLoading(true);

    const { data: messagesData } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(*),
        receiver:profiles!messages_receiver_id_fkey(*)
      `)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('sent_at', { ascending: false });

    const { data: usersData } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id);

    if (messagesData) setMessages(messagesData as any);
    if (usersData) setUsers(usersData);

    setLoading(false);
  };

  const handleSendMessage = async () => {
    if (!user) return;

    try {
      await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: formData.receiver_id,
        subject: formData.subject,
        content: formData.content,
      });

      setShowNewMessage(false);
      setFormData({ receiver_id: '', subject: '', content: '' });
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('messages')
        .update({ read: true })
        .eq('id', messageId);

      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const openMessage = (message: Message) => {
    setSelectedMessage(message);
    if (!message.read && message.receiver_id === user?.id) {
      handleMarkAsRead(message.id);
    }
  };

  const getInbox = () => messages.filter(m => m.receiver_id === user?.id);
  const getSent = () => messages.filter(m => m.sender_id === user?.id);
  const getUnreadCount = () => getInbox().filter(m => !m.read).length;

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading messages..." />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          <Button onClick={() => setShowNewMessage(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Message
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Inbox className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Inbox</p>
                <p className="text-3xl font-bold text-gray-900">{getInbox().length}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Unread</p>
                <p className="text-3xl font-bold text-gray-900">{getUnreadCount()}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-amber-100 p-3 rounded-lg">
                <Send className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Sent</p>
                <p className="text-3xl font-bold text-gray-900">{getSent().length}</p>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">Inbox</h2>
            </CardHeader>
            <CardBody>
              {getInbox().length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No messages in inbox</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {getInbox().map((message) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        !message.read
                          ? 'bg-blue-50 hover:bg-blue-100 border border-blue-200'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => openMessage(message)}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                          {!message.read && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                          {message.sender.full_name}
                        </p>
                        <span className="text-xs text-gray-500">
                          {new Date(message.sent_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-800">{message.subject}</p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-1">{message.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">Sent Messages</h2>
            </CardHeader>
            <CardBody>
              {getSent().length === 0 ? (
                <div className="text-center py-12">
                  <Send className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No sent messages</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {getSent().map((message) => (
                    <div
                      key={message.id}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => openMessage(message)}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-gray-900 text-sm">
                          To: {message.receiver.full_name}
                        </p>
                        <span className="text-xs text-gray-500">
                          {new Date(message.sent_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-800">{message.subject}</p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-1">{message.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showNewMessage}
        onClose={() => setShowNewMessage(false)}
        title="New Message"
      >
        <div className="space-y-4">
          <Select
            label="To"
            value={formData.receiver_id}
            onChange={(e) => setFormData({ ...formData, receiver_id: e.target.value })}
            options={[
              { value: '', label: 'Select recipient...' },
              ...users.map(u => ({ value: u.id, label: `${u.full_name} (${u.role})` })),
            ]}
            required
          />

          <Input
            label="Subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Message subject"
            required
          />

          <Textarea
            label="Message"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Write your message..."
            rows={6}
            required
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowNewMessage(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendMessage}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={selectedMessage !== null}
        onClose={() => setSelectedMessage(null)}
        title="Message"
      >
        {selectedMessage && (
          <div className="space-y-4">
            <div className="pb-4 border-b border-gray-200">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                {selectedMessage.sender_id === user?.id ? (
                  <>
                    <span className="font-medium">To:</span>
                    <span>{(selectedMessage as any).receiver.full_name}</span>
                  </>
                ) : (
                  <>
                    <span className="font-medium">From:</span>
                    <span>{(selectedMessage as any).sender.full_name}</span>
                  </>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {new Date(selectedMessage.sent_at).toLocaleString()}
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">
                {selectedMessage.subject}
              </h3>
              <p className="text-gray-700 whitespace-pre-wrap">{selectedMessage.content}</p>
            </div>

            <div className="flex justify-end pt-4">
              <Button onClick={() => setSelectedMessage(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
