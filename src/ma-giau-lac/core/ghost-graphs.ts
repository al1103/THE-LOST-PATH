import type { HidingGraph } from '../contracts';

export const WELL_HIDING_GRAPH: HidingGraph = {
  nodes: [
    { id: 'well-shaft', landmark: 'well', position: [-9.85, 0.05, -3.4], edges: [
      { to: 'well-trough', distance: 2.19 },
      { to: 'well-jar', distance: 2.25 },
    ] },
    { id: 'well-trough', landmark: 'well', position: [-11.4, 0.05, -4.95], edges: [
      { to: 'well-shaft', distance: 2.19 },
    ] },
    { id: 'well-jar', landmark: 'well', position: [-11.64, 0.05, -2.04], edges: [
      { to: 'well-shaft', distance: 2.25 },
    ] },
  ],
  appearances: [
    { id: 'well-first-encounter', landmark: 'well', position: [-6.8, 0.05, -3.4], anchorId: 'well-shaft' },
  ],
};

export const COMMUNAL_YARD_HIDING_GRAPH: HidingGraph = {
  nodes: [
    { id: 'yard-stele', landmark: 'communal-yard', position: [13.5, 0.05, -5.0], edges: [
      { to: 'yard-column-west', distance: 2.71 },
    ] },
    { id: 'yard-column-west', landmark: 'communal-yard', position: [16.0, 0.05, -3.95], edges: [
      { to: 'yard-stele', distance: 2.71 },
      { to: 'yard-column-east', distance: 3.5 },
    ] },
    { id: 'yard-column-east', landmark: 'communal-yard', position: [19.5, 0.05, -3.95], edges: [
      { to: 'yard-column-west', distance: 3.5 },
      { to: 'yard-tree', distance: 4.07 },
    ] },
    { id: 'yard-tree', landmark: 'communal-yard', position: [19.1, 0.05, -8.0], edges: [
      { to: 'yard-column-east', distance: 4.07 },
    ] },
  ],
  appearances: [
    { id: 'yard-hunt-start', landmark: 'communal-yard', position: [12.9, 0.05, -2.5], anchorId: 'yard-stele' },
  ],
};

export const POND_HIDING_GRAPH: HidingGraph = {
  nodes: [
    { id: 'pond-house-porch', landmark: 'pond', position: [-16.1, 0.05, -9.2], edges: [
      { to: 'pond-house-main-room', distance: 2.0, doorId: 'pond-house-front' },
    ] },
    { id: 'pond-house-main-room', landmark: 'pond', position: [-16.1, 0.05, -10.55], edges: [
      { to: 'pond-house-porch', distance: 2.0, doorId: 'pond-house-front' },
      { to: 'pond-house-inner-room', distance: 1.8, doorId: 'pond-house-room' },
    ] },
    { id: 'pond-house-inner-room', landmark: 'pond', position: [-16.1, 0.05, -12.1], edges: [
      { to: 'pond-house-main-room', distance: 1.8, doorId: 'pond-house-room' },
    ] },
    { id: 'pond-bank-east', landmark: 'pond', position: [-14.4, 0.05, -17.1], edges: [
      { to: 'pond-bank-west', distance: 3.4 },
      { to: 'pond-house-porch', distance: 7.1 },
    ] },
    { id: 'pond-bank-west', landmark: 'pond', position: [-17.8, 0.05, -17.1], edges: [
      { to: 'pond-bank-east', distance: 3.4 },
      { to: 'pond-house-porch', distance: 8.2 },
    ] },
  ],
  appearances: [
    { id: 'pond-house-hunt-start', landmark: 'pond', position: [-16.1, 0.05, -7.6], anchorId: 'pond-house-porch' },
    { id: 'pond-bank-hunt-start', landmark: 'pond', position: [-16.1, 0.05, -19.4], anchorId: 'pond-bank-east' },
  ],
};
