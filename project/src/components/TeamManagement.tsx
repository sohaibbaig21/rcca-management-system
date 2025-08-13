import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  MessageSquare, 
  Eye, 
  Calendar, 
  User, 
  Crown, 
  AlertCircle,
  CheckCircle,
  X,
  Send,
  Phone,
  Mail,
  CalendarDays,
  TrendingUp,
  Target,
  Users2,
  MessageCircle,
  Filter,
  Search
} from 'lucide-react';
import { rccaService, userService } from '../services/api';
import { RCCA } from '../types';

interface TeamMember {
  id: string;
  name: string;
  role: 'champion' | 'member';
  department: string;
  factory: string;
}

interface RCCATeam {
  rccaId: string;
  rccaTitle: string;
  champion: TeamMember;
  teamMembers: TeamMember[];
  startDate: Date;
  lastActivity: Date;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Completed' | 'Rejected';
  progress: number;
  priority: 'high' | 'medium' | 'low';
  department: string;
  factory: string;
}

interface Message {
  id: string;
  from: string;
  to: string[];
  subject: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface TeamManagementProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  isAdmin?: boolean;
}

const TeamManagement: React.FC<TeamManagementProps> = ({ isOpen, onClose, user, isAdmin: propIsAdmin }) => {
  const [teams, setTeams] = useState<RCCATeam[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<RCCATeam | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageForm, setMessageForm] = useState({
    to: [] as string[],
    subject: '',
    message: ''
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFactory, setFilterFactory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'progress'>('date');

  // Load teams data from real RCCA data
  useEffect(() => {
    const loadTeamsData = async () => {
      try {
        // Get all RCCAs
        const rccas = await rccaService.getAllRCCAs();
        console.log('Loaded RCCAs:', rccas);
        console.log('Number of RCCAs loaded:', rccas.length);
        if (rccas.length > 0) {
          console.log('Sample RCCA:', rccas[0]);
        }
        
        // Get all users for mapping
        const users = await userService.getAllUsers();
        console.log('Loaded users:', users);
        console.log('Number of users loaded:', users.length);
        if (users.length > 0) {
          console.log('Sample user:', users[0]);
        }
        
        // Convert RCCAs to team format
        const teamsData: RCCATeam[] = rccas.map((rcca: RCCA) => {
          // Find champion (creator)
          const championUser = users.find(u => u.id === rcca.createdBy);
          console.log(`RCCA ${rcca.id}: createdBy=${rcca.createdBy}, championUser=`, championUser);
          const champion = {
            id: rcca.createdBy || '',
            name: championUser?.name || rcca.createdBy || 'Unknown',
            department: rcca.department || 'Unknown',
            factory: rcca.factoryName || 'Unknown'
          };
          
          // Find team members
          const teamMembers = (rcca.assignedMembers || []).map((member: any) => {
            const memberId = typeof member === 'string' ? member : member.id;
            const memberName = typeof member === 'string' ? member : member.name;
            const user = users.find(u => u.id === memberId);
            return {
              id: memberId || '',
              name: user?.name || memberName || memberId || 'Unknown',
              role: 'member' as const,
              department: rcca.department || 'Unknown',
              factory: rcca.factoryName || 'Unknown'
            };
          });
          
          return {
            rccaId: rcca.id || rcca._id || '',
            rccaTitle: rcca.title || rcca.mentionProblem || 'Untitled RCCA',
            champion: {
              id: champion.id,
              name: champion.name,
              role: 'champion' as const,
              department: champion.department,
              factory: champion.factory
            },
            teamMembers,
            startDate: new Date(rcca.createdAt || Date.now()),
            lastActivity: new Date(rcca.updatedAt || rcca.createdAt || Date.now()),
            status: (rcca.status || 'Draft') as 'Draft' | 'Submitted' | 'Approved' | 'Completed' | 'Rejected',
            progress: calculateProgress(rcca),
            priority: (rcca.priority?.toLowerCase() || 'medium') as 'high' | 'medium' | 'low',
            department: rcca.department || 'Unknown',
            factory: rcca.factoryName || 'Unknown'
          };
        });
        
        console.log('Loaded teams data:', teamsData);
        console.log('User data:', user);
        console.log('Number of teams loaded:', teamsData.length);
        console.log('User is admin:', propIsAdmin);
        
        // If no teams found, add dummy data for demonstration
        if (teamsData.length === 0) {
          console.log('No teams found. Adding dummy data for demonstration.');
          const dummyTeams: RCCATeam[] = [
            {
              rccaId: 'RCCA-2024-001',
              rccaTitle: 'Production Line Efficiency Improvement',
              champion: {
                id: 'c030',
                name: 'naveed',
                role: 'champion',
                department: 'Production',
                factory: 'dpl1'
              },
              teamMembers: [
                {
                  id: 'c031',
                  name: 'Oliver',
                  role: 'member',
                  department: 'Quality Control',
                  factory: 'dpl1'
                },
                {
                  id: 'c032',
                  name: 'ava',
                  role: 'member',
                  department: 'Engineering',
                  factory: 'dpl1'
                },
                {
                  id: 'c033',
                  name: 'George',
                  role: 'member',
                  department: 'Maintenance',
                  factory: 'dpl1'
                }
              ],
              startDate: new Date('2024-01-15'),
              lastActivity: new Date('2024-01-28'),
              status: 'Approved',
              progress: 75,
              priority: 'high',
              department: 'Production',
              factory: 'dpl1'
            },
            {
              rccaId: 'RCCA-2024-002',
              rccaTitle: 'Quality Control Process Optimization',
              champion: {
                id: 'c034',
                name: 'lilly',
                role: 'champion',
                department: 'Quality Control',
                factory: 'dpl1'
              },
              teamMembers: [
                {
                  id: 'c035',
                  name: 'Harry',
                  role: 'member',
                  department: 'Production',
                  factory: 'dpl1'
                },
                {
                  id: 'c036',
                  name: 'amelia',
                  role: 'member',
                  department: 'Quality Control',
                  factory: 'dpl1'
                }
              ],
              startDate: new Date('2024-01-20'),
              lastActivity: new Date('2024-01-29'),
              status: 'Submitted',
              progress: 60,
              priority: 'medium',
              department: 'Quality Control',
              factory: 'dpl1'
            },
            {
              rccaId: 'RCCA-2024-003',
              rccaTitle: 'Safety Protocol Enhancement',
              champion: {
                id: 'c037',
                name: 'Jack',
                role: 'champion',
                department: 'Safety',
                factory: 'dpl1'
              },
              teamMembers: [
                {
                  id: 'c038',
                  name: 'poppy',
                  role: 'member',
                  department: 'HR',
                  factory: 'dpl1'
                },
                {
                  id: 'c039',
                  name: 'Henry',
                  role: 'member',
                  department: 'Operations',
                  factory: 'dpl1'
                },
                {
                  id: 'c040',
                  name: 'sophia',
                  role: 'member',
                  department: 'Safety',
                  factory: 'dpl1'
                }
              ],
              startDate: new Date('2024-01-10'),
              lastActivity: new Date('2024-01-25'),
              status: 'Completed',
              progress: 100,
              priority: 'high',
              department: 'Safety',
              factory: 'dpl1'
            },
            {
              rccaId: 'RCCA-2024-004',
              rccaTitle: 'Inventory Management System Upgrade',
              champion: {
                id: 'c041',
                name: 'charlotte',
                role: 'champion',
                department: 'IT',
                factory: 'dpl1'
              },
              teamMembers: [
                {
                  id: 'c042',
                  name: 'grace',
                  role: 'member',
                  department: 'Logistics',
                  factory: 'dpl1'
                },
                {
                  id: 'c043',
                  name: 'Archie',
                  role: 'member',
                  department: 'IT',
                  factory: 'dpl1'
                }
              ],
              startDate: new Date('2024-01-05'),
              lastActivity: new Date('2024-01-15'),
              status: 'Draft',
              progress: 25,
              priority: 'low',
              department: 'IT',
              factory: 'dpl1'
            },
            {
              rccaId: 'RCCA-2024-005',
              rccaTitle: 'Energy Consumption Reduction',
              champion: {
                id: 'c044',
                name: 'daisy',
                role: 'champion',
                department: 'Engineering',
                factory: 'dpl1'
              },
              teamMembers: [
                {
                  id: 'c045',
                  name: 'Thomas',
                  role: 'member',
                  department: 'Maintenance',
                  factory: 'dpl1'
                },
                {
                  id: 'c046',
                  name: 'florence',
                  role: 'member',
                  department: 'Engineering',
                  factory: 'dpl1'
                },
                {
                  id: 'c047',
                  name: 'rosie',
                  role: 'member',
                  department: 'Operations',
                  factory: 'dpl1'
                }
              ],
              startDate: new Date('2024-01-12'),
              lastActivity: new Date('2024-01-30'),
              status: 'Rejected',
              progress: 0,
              priority: 'medium',
              department: 'Engineering',
              factory: 'dpl1'
            }
          ];
          setTeams(dummyTeams);
        } else {
          console.log('Teams found:', teamsData.map(t => ({ 
            title: t.rccaTitle, 
            status: t.status, 
            champion: t.champion.name,
            isAdmin: propIsAdmin 
          })));
          setTeams(teamsData);
        }
      } catch (error) {
        console.error('Error loading teams data:', error);
        setTeams([]);
      }
    };
    
    loadTeamsData();
  }, []);
  
  // Calculate progress based on RCCA completion
  const calculateProgress = (rcca: RCCA): number => {
    if (rcca.status === 'Completed') return 100;
    if (rcca.status === 'Rejected') return 0;
    
    let progress = 0;
    if (rcca.problemDescription) progress += 20;
    if (rcca.immediateActions) progress += 20;
    if (rcca.rootCauseAnalysis) progress += 20;
    if (rcca.correctiveActions) progress += 20;
    if (rcca.verification) progress += 20;
    
    return progress;
  };

  const getDaysSinceStart = (startDate: Date) => {
    const now = new Date();
    const diffTime = now.getTime() - startDate.getTime();
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, days); // Ensure non-negative days
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'text-gray-600 bg-gray-100';
      case 'Submitted': return 'text-yellow-600 bg-yellow-100';
      case 'Approved': return 'text-green-600 bg-green-100';
      case 'Completed': return 'text-blue-600 bg-blue-100';
      case 'Rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredTeams = teams.filter(team => {
    // For employees, only show their own draft RCCAs
    // For admins, show all RCCAs including employee drafts
    if (!propIsAdmin) {
      // For employees, only show their own draft RCCAs
      if (team.status !== 'Draft' || team.champion.id !== user?.id) {
        console.log(`Filtering out team ${team.rccaTitle} - user is not admin, status is ${team.status}, and champion is ${team.champion.id} vs user ${user?.id}`);
        return false;
      }
    }
    
    const matchesStatus = filterStatus === 'all' || 
                         team.status === filterStatus || 
                         (filterStatus === 'Employee Drafts' && team.status === 'Draft' && team.champion.id !== user?.id);
    const matchesFactory = filterFactory === 'all' || team.factory === filterFactory;
    const matchesSearch = team.rccaTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.champion.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const shouldInclude = matchesStatus && matchesFactory && matchesSearch;
    if (!shouldInclude) {
      console.log(`Filtering out team ${team.rccaTitle} - status: ${matchesStatus}, factory: ${matchesFactory}, search: ${matchesSearch}`);
    }
    
    return shouldInclude;
  });

  console.log(`Filtering results: ${teams.length} total teams, ${filteredTeams.length} after filtering, isAdmin: ${propIsAdmin}`);
  
  const sortedTeams = [...filteredTeams].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case 'progress':
        return b.progress - a.progress;
      default:
        return 0;
    }
  });

  const handleSendMessage = () => {
    // Implement message sending logic
    console.log('Sending message:', messageForm);
    setShowMessageModal(false);
    setMessageForm({ to: [], subject: '', message: '' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-7xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users2 className="w-8 h-8" />
            <h2 className="text-2xl font-bold">
              {propIsAdmin ? 'RCCA Team Management' : 'My RCCA Drafts'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filters and Search */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
         
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
                {propIsAdmin && <option value="Employee Drafts">Employee Drafts</option>}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={filterFactory}
                onChange={(e) => setFilterFactory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Factories</option>
                <option value="DPL 1">DPL 1</option>
                <option value="DPL 2">DPL 2</option>
                <option value="URIL">URIL</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-600" />
              <input
                type="text"
                placeholder="Search RCCAs or champions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="date">Sort by Date</option>
                <option value="priority">Sort by Priority</option>
                <option value="progress">Sort by Progress</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex h-[calc(90vh-200px)]">
          {/* Teams List */}
          <div className="w-1/2 border-r border-gray-200 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">
                {propIsAdmin ? 'All RCCA Teams' : 'My Draft RCCAs'}
              </h3>
              <div className="space-y-4">
                {sortedTeams.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium mb-2">
                      {propIsAdmin ? 'No RCCA teams found' : 'No draft RCCAs found'}
                    </p>
                    <p className="text-sm">
                      {propIsAdmin 
                        ? 'There are currently no RCCA teams in the system.' 
                        : 'You haven\'t created any draft RCCAs yet.'
                      }
                    </p>
                  </div>
                ) : (
                  sortedTeams.map((team) => (
                    <div
                      key={team.rccaId}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedTeam?.rccaId === team.rccaId ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedTeam(team)}
                    >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{team.rccaTitle}</h4>
                        <p className="text-sm text-gray-600">ID: {team.rccaId}</p>
                      </div>
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(team.status)}`}>
                          {team.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Crown className="w-4 h-4" />
                        <span>{team.champion.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{team.teamMembers.length + 1} members</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{getDaysSinceStart(team.startDate)} days</span>
                      </div>
                    </div>
                    
                    {/* Team Members List */}
                    <div className="mb-3">
                      <div className="text-xs font-medium text-gray-700 mb-2">Team Members:</div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <Crown className="w-3 h-3 text-yellow-600" />
                          <span className="font-medium">{team.champion.name}</span>
                          <span className="text-gray-500">({team.champion.department})</span>
                        </div>
                        {team.teamMembers.map((member) => (
                          <div key={member.id} className="flex items-center gap-2 text-xs ml-4">
                            <Users className="w-3 h-3 text-blue-600" />
                            <span>{member.name}</span>
                            <span className="text-gray-500">({member.department})</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{team.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${team.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays className="w-3 h-3" />
                      <span>Started: {team.startDate.toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Last activity: {team.lastActivity.toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
                )}
              </div>
            </div>
          </div>

          {/* Team Details */}
          <div className="w-1/2 p-6 overflow-y-auto">
            {selectedTeam ? (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedTeam.rccaTitle}</h3>
                  <div className="flex gap-2 mb-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedTeam.status)}`}>
                      {selectedTeam.status}
                    </span>
                  </div>
                </div>

                {/* Champion Section */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-600" />
                    Team Champion
                  </h4>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-semibold text-gray-900">{selectedTeam.champion.name}</h5>
                        <p className="text-sm text-gray-600">{selectedTeam.champion.department} • {selectedTeam.champion.factory}</p>
                        <div className="flex gap-4 mt-2 text-sm">
                          <div className="flex items-center gap-1">
                            <Crown className="w-4 h-4 text-yellow-600" />
                            <span>Champion</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setMessageForm({
                            to: [selectedTeam.champion.id],
                            subject: `Message regarding ${selectedTeam.rccaId}`,
                            message: ''
                          });
                          setShowMessageModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Message Champion
                      </button>
                    </div>
                  </div>
                </div>

                {/* Team Members Section */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Team Members ({selectedTeam.teamMembers.length})
                  </h4>
                  <div className="space-y-3">
                    {selectedTeam.teamMembers.map((member) => (
                      <div key={member.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-semibold text-gray-900">{member.name}</h5>
                            <p className="text-sm text-gray-600">{member.department} • {member.factory}</p>
                            <div className="flex gap-4 mt-2 text-sm">
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4 text-blue-600" />
                                <span>Team Member</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setMessageForm({
                                to: [member.id],
                                subject: `Message regarding ${selectedTeam.rccaId}`,
                                message: ''
                              });
                              setShowMessageModal(true);
                            }}
                            className="flex items-center gap-2 px-3 py-1 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                          >
                            <MessageCircle className="w-3 h-3" />
                            Message
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setMessageForm({
                        to: selectedTeam.teamMembers.map(m => m.id),
                        subject: `Team message regarding ${selectedTeam.rccaId}`,
                        message: ''
                      });
                      setShowMessageModal(true);
                    }}
                    className="mt-4 flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message All Team Members
                  </button>
                </div>

                {/* Timeline and Progress */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Progress & Timeline
                  </h4>
                  <div className="space-y-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Overall Progress</span>
                        <span className="text-lg font-bold text-blue-600">{selectedTeam.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${selectedTeam.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">Started</span>
                        </div>
                        <p className="text-lg font-semibold">{selectedTeam.startDate.toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">{getDaysSinceStart(selectedTeam.startDate)} days ago</p>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-green-600" />
                          <span className="font-medium">Last Activity</span>
                        </div>
                        <p className="text-lg font-semibold">{selectedTeam.lastActivity.toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">
                          {Math.ceil((Date.now() - selectedTeam.lastActivity.getTime()) / (1000 * 60 * 60 * 24))} days ago
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Users2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>Select a team to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Message Modal */}
        {showMessageModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Send Message</h3>
                <button
                  onClick={() => setShowMessageModal(false)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={messageForm.subject}
                    onChange={(e) => setMessageForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter subject..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    value={messageForm.message}
                    onChange={(e) => setMessageForm(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={4}
                    placeholder="Enter your message..."
                  />
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSendMessage}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Send Message
                  </button>
                  <button
                    onClick={() => setShowMessageModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamManagement; 