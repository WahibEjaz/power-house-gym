// Everything the gym offers. The pages and the scripts in the browser both read this file.

export const HOURS = 'Every day, 6 in the morning to 11 at night'

export const SERVICES = [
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

export const COACHES = { Rashid: 'Strength', Adeel: 'Boxing and conditioning', Mehreen: 'Yoga and mobility', Sadia: 'Strength, women only' }

// weeks is how long the membership lasts, for the price of one visit
export const PLANS = [
  { id: 'day', name: 'Day pass', price: 500, weeks: 0, days: 1, plate: 5, text: 'Try the gym for one day.', perks: ['Everything for one day', 'One class if there is a free place'] },
  { id: 'month', name: 'One month', price: 4500, weeks: 4.35, days: 30, plate: 10, text: 'Stay as long as you like. No contract.', perks: ['All classes', 'A first plan from a coach', 'Pause it once for up to 7 days'] },
  { id: 'quarter', name: 'Three months', price: 12000, weeks: 13, days: 91, plate: 15, text: 'Long enough to see a difference.', perks: ['All classes', 'A new plan every month', 'Two personal training sessions', 'Pause it for up to 14 days'] },
  { id: 'year', name: 'One year', price: 40000, weeks: 52, days: 365, plate: 25, text: 'For people who have stopped looking.', perks: ['All classes', 'A new plan every month', 'One personal training session a month', 'Bring a friend on Fridays', 'Pause it for up to 45 days'] },
]
export const rupees = number => `Rs ${Math.round(number).toLocaleString('en-US')}`
export const perVisit = (plan, visits) => (plan.weeks ? plan.price / (plan.weeks * visits) : plan.price)

// day: 1 is Monday, 7 is Sunday
const daily = (days, time, minutes, service, name, coach, places) => days.map(day => ({ id: `${service}-${day}-${time.replace(':', '')}`, day, time, minutes, service, name, coach, places }))
export const CLASSES = [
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
].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time))

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const QUESTIONS = [
  ['I have never been to a gym. Is that a problem?', 'No. Tell us at the desk and a coach goes around with you. The classes "Learn to squat and deadlift" and "Boxing for beginners" start from zero.'],
  ['How do I pay?', 'At the desk, on your first visit. The website only reserves your membership, and it never asks for a card.'],
  ['Can I stop early?', 'The month ends by itself. For three months and a year you can pause, but the money is not paid back unless a doctor tells you to stop.'],
  ['Do I have to book classes?', 'Yes, because the places are limited. You can cancel until the class starts.'],
  ['Can my parents train here?', 'Yes. The hours from 6 to 10 in the morning are the quietest. After 50, or after a long break, talk to a doctor before you start.'],
]
