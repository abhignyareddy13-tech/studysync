import { useState, useEffect } from 'react';
import {
  Plus,
  X,
  Search,
  MapPin,
  ExternalLink,
  Bell,
  Calendar as CalendarIcon,
  Filter,
} from 'lucide-react';
import { toast } from 'sonner';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  registrationLink?: string;
  type: 'hackathon' | 'workshop' | 'competition' | 'seminar';
  createdBy: string;
  createdAt: string;
  personalReminder?: string;
}

const eventTypes = [
  { value: 'hackathon', label: 'Hackathon 💻', color: 'bg-purple-100 text-purple-700' },
  { value: 'workshop', label: 'Workshop 🛠️', color: 'bg-blue-100 text-blue-700' },
  { value: 'competition', label: 'Competition 🏆', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'seminar', label: 'Seminar 🎤', color: 'bg-green-100 text-green-700' },
];

export function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [registrationLink, setRegistrationLink] = useState('');
  const [type, setType] = useState<Event['type']>('hackathon');

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery, filterType]);

  const loadEvents = () => {
    const stored = localStorage.getItem('studysync_events');
    if (stored) {
      setEvents(JSON.parse(stored));
    } else {
      // Seed data
      const seedEvents: Event[] = [
        {
          id: '1',
          title: 'AI/ML Hackathon 2026',
          description: 'Build innovative AI solutions. Win prizes up to $10,000!',
          date: '2026-04-15T09:00',
          location: 'Tech Hub, Building A',
          registrationLink: 'https://example.com/register',
          type: 'hackathon',
          createdBy: 'system',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          title: 'React & Next.js Workshop',
          description: 'Learn modern web development with hands-on projects',
          date: '2026-04-05T14:00',
          location: 'Computer Lab 3',
          type: 'workshop',
          createdBy: 'system',
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          title: 'National Coding Competition',
          description: 'Compete with top coders nationwide. Live rounds.',
          date: '2026-04-20T10:00',
          location: 'Online',
          registrationLink: 'https://example.com/code-comp',
          type: 'competition',
          createdBy: 'system',
          createdAt: new Date().toISOString(),
        },
        {
          id: '4',
          title: 'Career Guidance Seminar',
          description: 'Industry experts share insights on tech careers',
          date: '2026-04-10T16:00',
          location: 'Auditorium',
          type: 'seminar',
          createdBy: 'system',
          createdAt: new Date().toISOString(),
        },
        {
          id: '5',
          title: 'Blockchain & Web3 Workshop',
          description: 'Explore decentralized applications and smart contracts',
          date: '2026-04-25T13:00',
          location: 'Innovation Center',
          type: 'workshop',
          createdBy: 'system',
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem('studysync_events', JSON.stringify(seedEvents));
      setEvents(seedEvents);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    if (searchQuery) {
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((event) => event.type === filterType);
    }

    // Sort by date
    filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    setFilteredEvents(filtered);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem('studysync_user') || '{}');

    const newEvent: Event = {
      id: Date.now().toString(),
      title,
      description,
      date,
      location,
      registrationLink,
      type,
      createdBy: user.id || 'anonymous',
      createdAt: new Date().toISOString(),
    };

    const updated = [...events, newEvent];
    setEvents(updated);
    localStorage.setItem('studysync_events', JSON.stringify(updated));

    toast.success('Event posted successfully!');
    closeModal();
  };

  const closeModal = () => {
    setShowModal(false);
    setTitle('');
    setDescription('');
    setDate('');
    setLocation('');
    setRegistrationLink('');
    setType('hackathon');
  };

  const setReminder = (event: Event) => {
    const reminderTime = prompt(
      'Set reminder (format: YYYY-MM-DDTHH:MM)',
      event.date.slice(0, 16)
    );

    if (reminderTime) {
      const updatedEvents = events.map((e) =>
        e.id === event.id ? { ...e, personalReminder: reminderTime } : e
      );
      setEvents(updatedEvents);
      localStorage.setItem('studysync_events', JSON.stringify(updatedEvents));

      // Schedule notification
      if ('Notification' in window && Notification.permission === 'granted') {
        const reminderDate = new Date(reminderTime);
        const now = new Date();
        const timeDiff = reminderDate.getTime() - now.getTime();

        if (timeDiff > 0) {
          setTimeout(() => {
            new Notification('StudySync Event Reminder', {
              body: `Event "${event.title}" is coming up!`,
              icon: '📅',
            });
          }, timeDiff);
          toast.success('Reminder set!');
        }
      } else if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            toast.success('Notifications enabled! Reminder set.');
          }
        });
      }
    }
  };

  const getEventTypeInfo = (type: string) => {
    return eventTypes.find((t) => t.value === type) || eventTypes[0];
  };

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) >= new Date();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      month: date.toLocaleDateString('en', { month: 'short' }),
      day: date.getDate(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      full: date.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' }),
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:ml-64">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Events & Opportunities</h1>
          <p className="text-gray-600">Discover hackathons, workshops, and competitions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Post Event
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              {eventTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No events found</p>
          <button
            onClick={() => setShowModal(true)}
            className="text-blue-500 hover:text-blue-600 font-medium"
          >
            Post the first event
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const typeInfo = getEventTypeInfo(event.type);
            const dateInfo = formatDate(event.date);
            const upcoming = isUpcoming(event.date);

            return (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  {/* Date Badge */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 bg-blue-500 rounded-lg flex flex-col items-center justify-center text-white flex-shrink-0">
                      <span className="text-xs font-medium">{dateInfo.month}</span>
                      <span className="text-xl font-bold">{dateInfo.day}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{event.title}</h3>
                      <span className={`inline-block text-xs px-2 py-1 rounded-full ${typeInfo.color}`}>
                        {typeInfo.label}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{event.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarIcon className="w-4 h-4" />
                      <span>{dateInfo.full} at {dateInfo.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  {event.personalReminder && (
                    <div className="mb-4 p-2 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-blue-700">
                        <Bell className="w-4 h-4" />
                        <span>Reminder: {formatDate(event.personalReminder).full}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {upcoming && (
                      <button
                        onClick={() => setReminder(event)}
                        className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <Bell className="w-4 h-4" />
                        {event.personalReminder ? 'Edit Reminder' : 'Set Reminder'}
                      </button>
                    )}
                    {event.registrationLink && (
                      <a
                        href={event.registrationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Register
                      </a>
                    )}
                  </div>

                  {!upcoming && (
                    <div className="mt-3 text-center text-sm text-gray-500 bg-gray-50 py-2 rounded-lg">
                      Event has passed
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Post New Event</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Event title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Event description"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as Event['type'])}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {eventTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Event location or 'Online'"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Link (optional)
                </label>
                <input
                  type="url"
                  value={registrationLink}
                  onChange={(e) => setRegistrationLink(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://example.com/register"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
                >
                  Post Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
