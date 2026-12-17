import Pako from 'pako';
import * as htmlparser2 from 'htmlparser2';

const MIRROR = 'https://planet.openstreetmap.org';

/**
 * Converts:
 * ```---
 * last_run: 2024-01-25 18:57:42.015653000 +00:00
 * sequence: 5853276
 * ```
 * To: `5853276`
 */
const extractSequenceNumber = (text: string): number | null => {
  const extractedString = text.match(/sequence: (\d+)/);

  if (!extractedString) {
    return null;
  }

  return parseInt(extractedString[1]);
};

const extractDate = (text: string): number | null => {
  const extractedDateText = text.match(/last_run: ([\d-]+ [\d:]+)/);

  if (!extractedDateText) return null;

  return Date.parse(extractedDateText[1].replace(' ', 'T'));
};

/**
 * Create the OSM sequence path
 * e.g "004/365/130"
 */
const createChangesetPath = (sequence: number) => {
  const seq = `000000000${sequence}`
    .slice(-9)
    .replace(/(\d{3})/g, '$1/')
    .replace(/\/$/, '');

  return seq;
};

const parseChangesets = (xml: string) => {
  const data: Record<string, string>[] = [];

  const parser = new htmlparser2.Parser({
    onopentag(name, attributes) {
      if (name === 'changeset') {
        const changeset = { ...attributes };
        // TODO: figure out how to also include children tags inside changeset
        data.push(changeset);
      }
    },
  });

  parser.write(xml);
  parser.end();

  return data;
};

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname !== '/latest-osm-changeset') {
      return new Response('Not Found', { status: 404 });
    }

    try {
      const osmStateResp = await fetch(`${MIRROR}/replication/changesets/state.yaml`);

      if (!osmStateResp.ok) {
        console.warn('Couldnt get the latest OSM state');
        return Response.json(
          { error: 'Could not get the latest OSM state' },
          { status: 502 },
        );
      }

      const text = await osmStateResp.text();
      const sequenceNumber = extractSequenceNumber(text);
      const stateDate = extractDate(text);

      if (sequenceNumber === null || stateDate === null) {
        console.warn('Couldnt parse the latest OSM state');
        return Response.json(
          { error: 'Could not parse the latest OSM state' },
          { status: 502 },
        );
      }

      const osmChangesetPath = createChangesetPath(sequenceNumber);
      const changesetResp = await fetch(
        `${MIRROR}/replication/changesets/${osmChangesetPath}.osm.gz`,
      );

      if (!changesetResp.ok) {
        console.warn('Couldnt get the latest OSM changeset');
        return Response.json(
          { error: 'Could not get the latest OSM changeset' },
          { status: 502 },
        );
      }

      const xml: string = Pako.inflate(
        new Uint8Array(await changesetResp.arrayBuffer()),
        { to: 'string' },
      );
      const changesets = parseChangesets(xml);

      return Response.json(
        { sequenceNumber, stateDate, changesets },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    } catch (error) {
      console.error('Failed to fetch latest OSM changeset', error);
      return Response.json(
        { error: 'Failed to fetch latest OSM changeset' },
        { status: 500 },
      );
    }
  },
};
