// What the site says before the owner has filled it in. Everything here can be changed on the Front desk page,
// and what the owner saves there is used instead. See `fill` at the end.

const DETAILS = {
  name: 'Power House',
  intro: 'Weights, boxing, yoga, and coaches who show you how. Open every day from 6 in the morning.',
  hours: 'Every day, 6 in the morning to 11 at night',
  note: 'The upper floor is for women only from Monday to Saturday, 10 to 1 and 4 to 6.',
  phone: '', email: '', address: '', map: '',
}

const SERVICES = [
  {
    id: 'strength', name: 'Weight room', image: 'strength',
    line: 'Racks, bars and plates. Someone is always there to spot you.',
    text: 'Six racks, a deadlift platform and dumbbells from 2 to 50 kg. New to the bar? A coach walks the floor all day and shows you the lift before you load it.',
    gets: ['Six racks and two benches', 'Dumbbells from 2 to 50 kg', 'A coach on the floor from open to close', 'Chalk and belts to borrow'],
    know: 'Come in flat shoes. Put the plates back when you are done, heaviest at the bottom.',
    coach: 'Rashid', tool: true,
  },
  {
    id: 'conditioning', name: 'Conditioning', image: 'cardio',
    line: 'Ropes, rowers and short circuits that leave you out of breath.',
    text: 'Half an hour on your own on a rower or a bike, or a 45 minute circuit with a group. The coach sets the pace for the slowest person, and the fastest one does more rounds.',
    gets: ['Rowers, bikes and treadmills', 'Two circuits a day', 'Jump ropes in every length', 'Every exercise in an easier version'],
    know: 'Eat something light two hours before, and bring water.',
    coach: 'Adeel',
  },
  {
    id: 'coaching', name: 'Personal training', image: 'coaching',
    line: 'One coach, one plan, and someone who notices when you skip.',
    text: 'You start with a talk about what you want and what hurts. Then you get a plan for four weeks and train with your coach once or twice a week. After a month you test again and see what changed.',
    gets: ['A plan written for you', 'One or two sessions a week', 'A test at the start and after four weeks', 'Messages to your coach between sessions'],
    know: 'Tell your coach about injuries and medicine you take. If you have a heart condition or you are pregnant, ask your doctor first.',
    coach: 'Rashid',
  },
  {
    id: 'boxing', name: 'Boxing', image: 'boxing',
    line: 'Learn to stand, move and hit the bag. Nobody hits you.',
    text: 'The first lessons are only stance, footwork and the straight punches. From the second month you can join pad work with a partner. Sparring is only for people who ask for it, with a coach in the ring.',
    gets: ['Eight heavy bags', 'Gloves and wraps to borrow in your first month', 'Classes for beginners and advanced', 'Pad work with a coach'],
    know: 'Cut your nails and take off rings. After the first month bring your own gloves.',
    coach: 'Adeel',
  },
  {
    id: 'yoga', name: 'Yoga and mobility', image: 'yoga',
    line: 'For stiff backs, desk shoulders and the day after leg day.',
    text: 'Slow classes on the mat, with a block for everyone who cannot reach the floor yet. The mobility class is shorter and works on hips, back and shoulders before you lift.',
    gets: ['Mats, blocks and rollers are here', 'A slow class in the morning and in the evening', 'A 30 minute mobility class', 'At most 14 people in a class'],
    know: 'Come barefoot or in socks. A position may pull, but it must not hurt.',
    coach: 'Mehreen',
  },
  {
    id: 'women', name: "Women's hours", image: 'women',
    line: 'The whole upper floor, only women, with women coaches.',
    text: 'From Monday to Saturday the upper floor is closed to men from 10 to 1 and from 4 to 6. There are racks, machines and mats up there, and the coaches in these hours are women.',
    gets: ['Its own entrance and changing room', 'Racks, dumbbells and machines', 'Women coaches only', 'Included in every membership'],
    know: 'Children up to 10 can wait in the room next to the reception.',
    coach: 'Sadia',
  },
]

const COACHES = [
  { id: 'rashid', name: 'Rashid', does: 'Strength' }, { id: 'adeel', name: 'Adeel', does: 'Boxing and conditioning' },
  { id: 'mehreen', name: 'Mehreen', does: 'Yoga and mobility' }, { id: 'sadia', name: 'Sadia', does: 'Strength, women only' },
]

// plate is the picture of the plan: 5 white, 10 green, 15 yellow, 25 red
const PLANS = [
  { id: 'day', name: 'Day pass', price: 500, days: 1, plate: 5, text: 'Try the gym for one day.', perks: ['Everything for one day', 'One class if there is a free place'] },
  { id: 'month', name: 'One month', price: 4500, days: 30, plate: 10, text: 'Stay as long as you like. No contract.', perks: ['All classes', 'A first plan from a coach', 'Pause it once for up to 7 days'] },
  { id: 'quarter', name: 'Three months', price: 12000, days: 91, plate: 15, text: 'Long enough to see a difference.', perks: ['All classes', 'A new plan every month', 'Two personal training sessions', 'Pause it for up to 14 days'] },
  { id: 'year', name: 'One year', price: 40000, days: 365, plate: 25, text: 'For people who have stopped looking.', perks: ['All classes', 'A new plan every month', 'One personal training session a month', 'Bring a friend on Fridays', 'Pause it for up to 45 days'] },
]
export const rupees = number => `Rs ${Math.round(number).toLocaleString('en-US')}`
export const perVisit = (plan, visits) => (plan.days > 6 ? plan.price / ((plan.days / 7) * visits) : plan.price)

// day: 1 is Monday, 7 is Sunday
const daily = (days, time, minutes, service, name, coach, places) => days.map(day => ({ id: `${service}-${day}-${time.replace(':', '')}`, day, time, minutes, service, name, coach, places }))
const CLASSES = [
  ...daily([1, 3, 5], '07:00', 60, 'yoga', 'Morning yoga', 'Mehreen', 14),
  ...daily([2, 4, 6], '07:00', 45, 'conditioning', 'Early circuit', 'Adeel', 16),
  ...daily([1, 2, 3, 4, 5, 6], '11:00', 60, 'women', 'Strength for women', 'Sadia', 12),
  ...daily([2, 4], '16:30', 60, 'women', 'Boxing for women', 'Sadia', 10),
  ...daily([1, 3, 5], '18:00', 60, 'boxing', 'Boxing for beginners', 'Adeel', 12),
  ...daily([2, 4], '18:00', 60, 'strength', 'Learn to squat and deadlift', 'Rashid', 8),
  ...daily([1, 3, 5], '19:30', 45, 'conditioning', 'Evening circuit', 'Adeel', 16),
  ...daily([2, 4], '19:30', 60, 'boxing', 'Boxing advanced', 'Adeel', 12),
  ...daily([1, 4], '21:00', 30, 'yoga', 'Mobility', 'Mehreen', 14),
  ...daily([6], '17:00', 90, 'strength', 'Open bar: test your best lifts', 'Rashid', 10),
  ...daily([7], '10:00', 75, 'yoga', 'Long yoga', 'Mehreen', 14),
  ...daily([7], '18:00', 45, 'conditioning', 'Sunday circuit', 'Adeel', 16),
]

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const QUESTIONS = [
  ['I have never been to a gym. Is that a problem?', 'No. Tell us at the desk and a coach goes around with you. The classes "Learn to squat and deadlift" and "Boxing for beginners" start from zero.'],
  ['How do I pay?', 'At the desk, on your first visit. The website only reserves your membership, and it never asks for a card.'],
  ['Can I stop early?', 'The month ends by itself. For three months and a year you can pause, but the money is not paid back unless a doctor tells you to stop.'],
  ['Do I have to book classes?', 'Yes, because the places are limited. You can cancel until the class starts.'],
  ['Can my parents train here?', 'Yes. The hours from 6 to 10 in the morning are the quietest. After 50, or after a long break, talk to a doctor before you start.'],
]

// The database cannot keep an empty list, so an empty one is kept as { none: true }
const list = (saved, start) => (saved ? Object.entries(saved).filter(([id]) => id !== 'none').map(([id, item]) => ({ id, ...item })) : start)

// The start content with what the owner saved in its place
export function fill(saved) {
  return {
    ready: Boolean(saved?.details), // false until the owner has written down who and where the gym is
    details: { ...DETAILS, ...saved?.details },
    services: SERVICES.map(service => ({ ...service, ...saved?.services?.[service.id] })),
    coaches: list(saved?.coaches, COACHES),
    plans: PLANS.map(plan => ({ ...plan, ...saved?.plans?.[plan.id] })),
    classes: list(saved?.classes, CLASSES).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)),
    questions: saved?.questions ? list(saved.questions).map(({ question, answer }) => ({ question, answer })) : QUESTIONS.map(([question, answer]) => ({ question, answer })),
  }
}

// Lists the way the database keeps them
export const byId = items => (items.length ? Object.fromEntries(items.map(({ id, ...item }) => [id, item])) : { none: true })
export const safe = text => String(text ?? '').replace(/[&<>"']/g, sign => `&#${sign.charCodeAt()};`)
