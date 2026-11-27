export type Status = 'online' | 'away' | 'offline'

export interface Member {
  id: string
  name: string
  role: string
  status: Status
  color: string
  initials: string
}

export interface Conversation {
  id: string
  kind: 'channel' | 'dm'
  name: string
  description?: string
  isPrivate?: boolean
  unread: number
  dmMemberId?: string
}

export interface Reaction {
  emoji: string
  count: number
  mine: boolean
}

export interface Attachment {
  name: string
  size: string
  kind: string
}

export interface Message {
  id: string
  convId: string
  senderId: string
  text: string
  time: string
  reactions: Reaction[]
  attachment?: Attachment
}

export const YOU_ID = 'you'

export const MEMBERS: Member[] = [
  { id: 'you', name: 'Alex Rivera', role: 'Product manager', status: 'online', color: 'bg-violet-600', initials: 'AR' },
  { id: 'sara', name: 'Sara Kim', role: 'Product designer', status: 'online', color: 'bg-pink-500', initials: 'SK' },
  { id: 'omar', name: 'Omar Haddad', role: 'Frontend engineer', status: 'online', color: 'bg-sky-600', initials: 'OH' },
  { id: 'lena', name: 'Lena Fischer', role: 'Backend engineer', status: 'away', color: 'bg-emerald-600', initials: 'LF' },
  { id: 'diego', name: 'Diego Alvarez', role: 'Brand designer', status: 'online', color: 'bg-amber-500', initials: 'DA' },
  { id: 'priya', name: 'Priya Nair', role: 'QA engineer', status: 'offline', color: 'bg-rose-500', initials: 'PN' },
  { id: 'tom', name: 'Tom Becker', role: 'Marketing lead', status: 'away', color: 'bg-teal-600', initials: 'TB' },
  { id: 'nadia', name: 'Nadia Hassan', role: 'Support specialist', status: 'online', color: 'bg-indigo-600', initials: 'NH' },
]

export const MEMBER_MAP: Record<string, Member> = Object.fromEntries(
  MEMBERS.map((m) => [m.id, m]),
)

export const CONVERSATIONS: Conversation[] = [
  { id: 'c-general', kind: 'channel', name: 'general', description: 'Team-wide announcements and updates', isPrivate: false, unread: 3 },
  { id: 'c-design', kind: 'channel', name: 'design', description: 'Design reviews, mockups and feedback', isPrivate: false, unread: 1 },
  { id: 'c-engineering', kind: 'channel', name: 'engineering', description: 'Ship notes, deploys and code talk', isPrivate: false, unread: 2 },
  { id: 'c-random', kind: 'channel', name: 'random', description: 'Off-topic chat, pets and weekend plans', isPrivate: false, unread: 0 },
  { id: 'c-launch', kind: 'channel', name: 'product-launch', description: 'Launch checklist and go-live coordination', isPrivate: true, unread: 5 },
  { id: 'd-sara', kind: 'dm', name: 'Sara Kim', unread: 2, dmMemberId: 'sara' },
  { id: 'd-omar', kind: 'dm', name: 'Omar Haddad', unread: 0, dmMemberId: 'omar' },
  { id: 'd-lena', kind: 'dm', name: 'Lena Fischer', unread: 1, dmMemberId: 'lena' },
  { id: 'd-diego', kind: 'dm', name: 'Diego Alvarez', unread: 0, dmMemberId: 'diego' },
]

export const MESSAGES: Message[] = [
  // #general — 6
  { id: 'm-g1', convId: 'c-general', senderId: 'you', text: 'Good morning, team. Launch week starts today — please keep all launch updates in #product-launch.', time: '09:02', reactions: [{ emoji: '👍', count: 4, mine: false }, { emoji: '🎉', count: 2, mine: false }] },
  { id: 'm-g2', convId: 'c-general', senderId: 'tom', text: 'The announcement post is scheduled for Thursday 10:00. Blog draft is ready for review.', time: '09:15', reactions: [{ emoji: '👍', count: 3, mine: false }] },
  { id: 'm-g3', convId: 'c-general', senderId: 'nadia', text: 'Support inbox is quiet this morning. Only two tickets overnight, both already answered.', time: '09:31', reactions: [] },
  { id: 'm-g4', convId: 'c-general', senderId: 'sara', text: 'Reminder: design critique moves to 14:00 today so engineering can join.', time: '09:48', reactions: [{ emoji: '❤️', count: 2, mine: false }] },
  { id: 'm-g5', convId: 'c-general', senderId: 'omar', text: 'Staging deploy finished. Please test the new onboarding flow before noon.', time: '10:05', reactions: [{ emoji: '👍', count: 5, mine: true }] },
  { id: 'm-g6', convId: 'c-general', senderId: 'lena', text: 'Database migration is done. No downtime, all checks green.', time: '10:22', reactions: [{ emoji: '🎉', count: 3, mine: false }] },
  // #design — 5
  { id: 'm-d1', convId: 'c-design', senderId: 'sara', text: 'New home screen mockups are in Figma. The hero section got a cleaner layout.', time: '08:40', reactions: [{ emoji: '❤️', count: 4, mine: false }] },
  { id: 'm-d2', convId: 'c-design', senderId: 'diego', text: 'I like the new spacing, but the headline feels a bit heavy. Trying a lighter weight now.', time: '08:55', reactions: [] },
  { id: 'm-d3', convId: 'c-design', senderId: 'you', text: 'Agreed on the lighter headline. Can we also test the button in the brand blue?', time: '09:10', reactions: [{ emoji: '👍', count: 2, mine: false }] },
  { id: 'm-d4', convId: 'c-design', senderId: 'sara', text: 'Done — version 3 is up with the blue button and the lighter headline.', time: '09:26', reactions: [{ emoji: '😄', count: 2, mine: false }] },
  { id: 'm-d5', convId: 'c-design', senderId: 'diego', text: 'Version 3 looks great. Shipping it to the critique at 14:00.', time: '09:41', reactions: [{ emoji: '🎉', count: 1, mine: false }] },
  // #engineering — 5
  { id: 'm-e1', convId: 'c-engineering', senderId: 'omar', text: 'The search API is 40% faster after the index fix. Numbers are in the thread.', time: '08:12', reactions: [{ emoji: '👍', count: 6, mine: false }] },
  { id: 'm-e2', convId: 'c-engineering', senderId: 'lena', text: 'Nice work. Did the fix change anything for the mobile search results?', time: '08:30', reactions: [] },
  { id: 'm-e3', convId: 'c-engineering', senderId: 'omar', text: 'No change on mobile — same results, just faster. I checked on two devices.', time: '08:44', reactions: [{ emoji: '👍', count: 2, mine: false }] },
  { id: 'm-e4', convId: 'c-engineering', senderId: 'priya', text: 'QA passed on the onboarding flow. One small bug on the password screen, ticket filed.', time: '09:05', reactions: [] },
  { id: 'm-e5', convId: 'c-engineering', senderId: 'you', text: 'Thanks Priya. Omar, can you pick up that password ticket before the launch freeze?', time: '09:20', reactions: [{ emoji: '❤️', count: 1, mine: false }] },
  // #random — 4
  { id: 'm-r1', convId: 'c-random', senderId: 'diego', text: 'My cat sat on my keyboard during standup again. She runs the meeting now.', time: '08:05', reactions: [{ emoji: '😄', count: 7, mine: false }] },
  { id: 'm-r2', convId: 'c-random', senderId: 'tom', text: 'Weekend hike photos are in the shared album. The lake at sunrise was worth the 5am start.', time: '08:33', reactions: [{ emoji: '❤️', count: 3, mine: false }] },
  { id: 'm-r3', convId: 'c-random', senderId: 'nadia', text: 'Coffee recommendation: the new place on Elm Street makes a very good flat white.', time: '09:12', reactions: [] },
  { id: 'm-r4', convId: 'c-random', senderId: 'sara', text: 'Trying it tomorrow. If it is bad, Nadia owes us all coffee.', time: '09:30', reactions: [{ emoji: '😄', count: 4, mine: true }] },
  // #product-launch — 4
  { id: 'm-l1', convId: 'c-launch', senderId: 'you', text: 'Launch checklist: blog post, app store screenshots, support macros, status page. Who owns the status page?', time: '09:00', reactions: [] },
  { id: 'm-l2', convId: 'c-launch', senderId: 'lena', text: 'I own the status page. It is ready, just needs the final go-live time.', time: '09:18', reactions: [{ emoji: '👍', count: 3, mine: false }] },
  { id: 'm-l3', convId: 'c-launch', senderId: 'tom', text: 'Go-live is Thursday 10:00. I will confirm with the app stores today.', time: '09:35', reactions: [] },
  { id: 'm-l4', convId: 'c-launch', senderId: 'omar', text: 'Feature flag is ready. We can roll out to 10% first and watch the metrics.', time: '09:52', reactions: [{ emoji: '🎉', count: 2, mine: false }] },
  // DM Sara — 5
  { id: 'm-s1', convId: 'd-sara', senderId: 'sara', text: 'Hi Alex! Can you look at the onboarding screens when you have a moment?', time: '08:20', reactions: [] },
  { id: 'm-s2', convId: 'd-sara', senderId: 'you', text: 'Of course — I will review them after standup and leave comments in Figma.', time: '08:35', reactions: [{ emoji: '👍', count: 1, mine: false }] },
  { id: 'm-s3', convId: 'd-sara', senderId: 'sara', text: 'Thank you! The main question is the empty state on step 3.', time: '08:47', reactions: [] },
  { id: 'm-s4', convId: 'd-sara', senderId: 'you', text: 'Noted. I think a short illustration plus one line of copy would work there.', time: '09:01', reactions: [{ emoji: '❤️', count: 1, mine: false }] },
  { id: 'm-s5', convId: 'd-sara', senderId: 'sara', text: 'Perfect, I will sketch that today and show you at the critique.', time: '09:14', reactions: [] },
  // DM Omar — 3
  { id: 'm-o1', convId: 'd-omar', senderId: 'omar', text: 'The password ticket is fixed and merged. Ready for QA.', time: '09:40', reactions: [] },
  { id: 'm-o2', convId: 'd-omar', senderId: 'you', text: 'Great, thank you. Priya will test it this afternoon.', time: '09:55', reactions: [{ emoji: '👍', count: 1, mine: false }] },
  { id: 'm-o3', convId: 'd-omar', senderId: 'omar', text: 'Sounds good. Let me know if QA finds anything else.', time: '10:01', reactions: [] },
  // DM Lena — 3
  { id: 'm-n1', convId: 'd-lena', senderId: 'lena', text: 'The migration finished with no downtime. All checks are green.', time: '09:50', reactions: [] },
  { id: 'm-n2', convId: 'd-lena', senderId: 'you', text: 'Excellent work, thank you for the early start.', time: '10:03', reactions: [{ emoji: '❤️', count: 1, mine: false }] },
  { id: 'm-n3', convId: 'd-lena', senderId: 'lena', text: 'Anytime. I will keep an eye on the metrics until lunch.', time: '10:10', reactions: [] },
  // DM Diego — 4
  { id: 'm-x1', convId: 'd-diego', senderId: 'diego', text: 'Brand palette update is ready. The new blue is a touch deeper.', time: '08:15', reactions: [] },
  { id: 'm-x2', convId: 'd-diego', senderId: 'you', text: 'I like it. Does it still pass contrast on the light background?', time: '08:29', reactions: [] },
  { id: 'm-x3', convId: 'd-diego', senderId: 'diego', text: 'Yes — 4.8 to 1 on white, so it passes for normal text.', time: '08:41', reactions: [{ emoji: '👍', count: 1, mine: false }] },
  { id: 'm-x4', convId: 'd-diego', senderId: 'you', text: 'Perfect, let us roll it out with the launch.', time: '08:58', reactions: [] },
]

export const AUTO_REPLIES: Record<string, string[]> = {
  'd-sara': [
    'Thanks Alex! I will update the mockups and send you the new version.',
    'Got it — I will leave my notes in Figma before the critique.',
    'That works for me. Let me try it and show you the result.',
  ],
  'd-omar': [
    'On it — I will check that and get back to you shortly.',
    'Good catch. I will look into it now and update the ticket.',
    'Done on my side. Let me know if you need anything else.',
  ],
  'd-lena': [
    'Understood. I will keep an eye on it and report back.',
    'Thanks for the heads-up — I will check the logs now.',
    'All good here. The metrics look stable so far.',
  ],
  'd-diego': [
    'Nice! I will try that direction and share a draft today.',
    'Got it — I will update the palette and send you the new swatches.',
    'Love that idea. Let me sketch it and show you at the critique.',
  ],
}

export const REACTION_EMOJIS = ['👍', '❤️', '😄', '🎉'] as const

export const DEMO_FILES = [
  { name: 'launch-brief.pdf', size: '2.4 MB', kind: 'PDF' },
  { name: 'design-specs-v3.pdf', size: '1.8 MB', kind: 'PDF' },
  { name: 'onboarding-flow.png', size: '860 KB', kind: 'Image' },
  { name: 'launch-checklist.xlsx', size: '312 KB', kind: 'Sheet' },
] as const
