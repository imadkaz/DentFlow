import { endMinutes, startMinutes, type Appointment } from './appointment';

export interface Placed {
  appt: Appointment;
  lane: number;
  lanes: number;
}

/**
 * Side-by-side layout for one day of a calendar: overlapping appointments (different doctors)
 * are put in separate lanes so none is hidden behind another.
 */
export function assignLanes(dayAppts: Appointment[]): Placed[] {
  const sorted = [...dayAppts].sort((a, b) => startMinutes(a) - startMinutes(b) || endMinutes(a) - endMinutes(b));
  const placed: Placed[] = [];
  let cluster: Placed[] = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];

  const flush = () => {
    for (const p of cluster) p.lanes = laneEnds.length;
    placed.push(...cluster);
    cluster = [];
    laneEnds = [];
  };

  for (const appt of sorted) {
    const start = startMinutes(appt);
    if (cluster.length > 0 && start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = endMinutes(appt);
    clusterEnd = Math.max(clusterEnd, endMinutes(appt));
    cluster.push({ appt, lane, lanes: 1 });
  }
  flush();
  return placed;
}
