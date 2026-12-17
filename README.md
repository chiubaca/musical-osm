# Musical OSM

<div align="center">
  <h1> Musical OSM </h1>
  <p>🎶 The sound of OpenStreetMap edits 🎵</p>
</div>

A data visualisation that explores the use of music and geography. Whenever a new [Open Street Map edit](https://www.openstreetmap.org/) has been commited, a relaxing chime sounds and the location is pin-pointed on the map.

Heavily inspired by [Trams of Helsinki](https://codepen.io/teropa/full/mBbPEe) by Tero Parviainen.

Similar project [Listen to Wikipedia](http://listen.hatnote.com/).

[Blogged](https://dev.to/chiubaca/what-inspired-you-to-learn-to-code-4iel)

[Live App](https://musical-osm.chiubaca.com/)

---

# Running Locally

Clone the project and `cd` into the project.

## Install Dependencies

```
npm i
```

## Running dev server

```
npm run dev
```

## Running with the Cloudflare Worker

```
npm run worker:dev
```

# Deploying

The app is hosted on Cloudflare Workers with Workers Static Assets.

```
npm run deploy
```
