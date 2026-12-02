// Three tracks, eight sections a lap, five laps a moto. Each section has a kind; the kind
// picks which rider stat sets the pace (section-choices.js) and which surface the tyre
// grip is read against (tyres.js).
export const TRACKS = {
  canyon: {
    id: 'canyon', name: 'Redrock Canyon', round: 1, surface: 'hardpack', baseLap: 96.0,
    photo: 'track-canyon.jpg', statePhoto: 'canyon-state.jpg',
    tagline: 'Hard-pack, big air, ruts that bite',
    sections: ['straight', 'jump', 'berm', 'whoops', 'jump', 'berm', 'sand', 'straight'],
  },
  forest: {
    id: 'forest', name: 'Pinewood Mud', round: 2, surface: 'mud', baseLap: 104.0,
    photo: 'track-forest.jpg', statePhoto: 'forest-state.jpg',
    tagline: 'Rain, ruts and 0.9 kg of mud a lap',
    sections: ['straight', 'mud', 'berm', 'jump', 'mud', 'whoops', 'berm', 'mud'],
  },
  volcano: {
    id: 'volcano', name: 'Ashfall', round: 3, surface: 'sand', baseLap: 99.0,
    photo: 'track-volcano.jpg', statePhoto: 'volcano-state.jpg',
    tagline: 'Volcanic sand under lights — Paddle or perish',
    sections: ['straight', 'sand', 'berm', 'jump', 'sand', 'whoops', 'berm', 'sand'],
  },
};

export const TRACK_ORDER = ['canyon', 'forest', 'volcano'];

/** The stat that sets the pace on a section kind. Mud counts 0.55 on mud sections and
// 0.35 on sand sections (the rest is berm); jumps and whoops run on jump, berms on berm,
// straights on the gate/berm blend. */
export function sectionStat(rider, kind) {
  if (kind === 'mud') return 0.55 * rider.mud + 0.45 * rider.berm;
  if (kind === 'sand') return 0.35 * rider.mud + 0.65 * rider.berm;
  if (kind === 'jump' || kind === 'whoops') return rider.jump;
  if (kind === 'berm') return rider.berm;
  return (rider.gate + rider.berm) / 2;
}

/** Section base seconds: the track's lap split eight ways. */
export function sectionBase(track) {
  return track.baseLap / 8;
}
