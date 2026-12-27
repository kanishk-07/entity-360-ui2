import { directory, type PersonSummary } from "./directory";

export type Fields = Record<string, string>;
export type RecordGroup = { title: string; fields: Fields };
export type Connection = RecordGroup & { kind: "company" | "person"; id: string };
export type Section = "Identity" | "Relationships" | "Holdings" | "Regulatory" | "Timeline" | "Sources";
export type Profile = {
  person: PersonSummary;
  risk: { scores: number[]; label: string; counts: Fields };
  sections: Record<Exclude<Section, "Relationships">, RecordGroup[]> & { Relationships: Connection[] };
};

const companies = [
  "Orion Textiles",
  "Vertex Capital",
  "Meridian India",
  "Apex Holdings",
  "Pinecrest Labs",
  "Cedar Finance",
  "Delta Logistics",
  "Nova Ventures",
];

type Fixture = {
  dob: string;
  gender: string;
  street: string;
  companyIndexes: number[];
  stake: number;
  scores: number[];
  label: string;
  review?: boolean;
  action?: boolean;
};

// Scores, labels and case flags are fixtures, never inferred from personal details.
const fixtures: Record<string, Fixture> = {
  "P-10482": {
    dob: "14 May 1983",
    gender: "Male",
    street: "14, Harbour Heights",
    companyIndexes: [0, 1, 2, 3],
    stake: 12.4,
    label: "Elevated",
    review: true,
    action: true,
    scores: [35, 49, 43, 51, 49, 55, 52, 63, 65, 59, 66, 68],
  },
  "P-10539": {
    dob: "26 Sep 1988",
    gender: "Female",
    street: "22, Aranya Enclave",
    companyIndexes: [4, 2, 5, 3],
    stake: 8.2,
    label: "Low",
    scores: [32, 30, 31, 28, 34, 28, 27, 22, 23, 18, 22, 21],
  },
  "P-10976": {
    dob: "07 Jun 1979",
    gender: "Male",
    street: "16, Cedar Park",
    companyIndexes: [3, 1, 6, 4],
    stake: 16.7,
    label: "Moderate",
    review: true,
    scores: [32, 38, 42, 34, 28, 30, 33, 42, 36, 35, 41, 45],
  },
  "P-11324": {
    dob: "19 Jan 1986",
    gender: "Female",
    street: "28, Lotus Court",
    companyIndexes: [5, 0, 3, 2],
    stake: 6.8,
    label: "Low",
    scores: [28, 29, 28, 25, 26, 24, 25, 24, 21, 27, 28, 26],
  },
  "P-12110": {
    dob: "07 Oct 1981",
    gender: "Male",
    street: "41, Banyan Terrace",
    companyIndexes: [6, 4, 1, 7],
    stake: 11.2,
    label: "Moderate",
    scores: [22, 30, 28, 26, 39, 32, 29, 30, 35, 32, 36, 39],
  },
  "P-12781": {
    dob: "03 Nov 1990",
    gender: "Male",
    street: "08, Riverstone Gardens",
    companyIndexes: [2, 5, 7, 1],
    stake: 4.4,
    label: "Low",
    scores: [24, 27, 26, 21, 26, 22, 18, 20, 24, 23, 21, 19],
  },
  "P-13560": {
    dob: "20 Feb 1985",
    gender: "Female",
    street: "51, Lakewood Place",
    companyIndexes: [1, 3, 4, 5],
    stake: 9.6,
    label: "Moderate",
    review: true,
    scores: [19, 21, 25, 22, 28, 29, 30, 39, 35, 41, 44, 46],
  },
  "P-14286": {
    dob: "15 Aug 1982",
    gender: "Male",
    street: "37, Hillview Crescent",
    companyIndexes: [7, 6, 5, 0],
    stake: 14.3,
    label: "Low",
    scores: [29, 33, 32, 25, 22, 27, 23, 30, 22, 21, 24, 23],
  },
};

const personLinks: [number, number, string, string][] = [
  [0, 1, "Shared director", "Apex Holdings"],
  [0, 3, "Related party", "Annual return"],
  [0, 2, "Shared shareholder", "Vertex Capital"],
  [0, 4, "Sibling", "Family declaration"],
  [1, 5, "Related party", "Annual return"],
  [1, 6, "Common email domain", "Corporate directory"],
  [1, 7, "Sibling", "Family declaration"],
  [2, 4, "Common email domain", "Corporate directory"],
  [2, 5, "Related party", "Annual return"],
  [2, 6, "Related party", "Annual return"],
  [3, 4, "Related party", "Annual return"],
  [3, 5, "Common email domain", "Corporate directory"],
  [3, 7, "Related party", "Annual return"],
  [4, 7, "Related party", "Annual return"],
  [5, 6, "Related party", "Annual return"],
  [6, 7, "Common email domain", "Corporate directory"],
];

function network(index: number, data: Fixture): Connection[] {
  const links = personLinks.filter(([a, b]) => a === index || b === index);
  const roles = ["Promoter", "Shareholder", "Authorised signatory", "Director"];
  const dates = ["12 Jun 2019", "02 Apr 2021", "10 Jan 2023", "23 Aug 2024"];
  const connections: Connection[] = [];
  data.companyIndexes.forEach((company, i) => {
    const [a, b, relation, basis] = links[i];
    const peer = directory[a === index ? b : a];
    connections.push(
      {
        kind: "company",
        id: "E-204" + company,
        title: companies[company],
        fields: {
          Relationship: roles[i],
          Status: "Active",
          Since: dates[i],
          "Entity ID": "E-204" + company,
          Source: i === 1 ? "Exchange filing" : "MCA",
        },
      },
      {
        kind: "person",
        id: peer.id,
        title: peer.name,
        fields: {
          Relationship: relation,
          "Linked through": basis,
          "Person ID": peer.id,
          Location: peer.city + ", " + peer.state,
        },
      },
    );
  });
  return connections;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function regulatory(data: Fixture, ref: string) {
  const cases: RecordGroup[] = [];
  const watchlist: RecordGroup[] = [];
  const actions: RecordGroup[] = [];
  if (data.review) {
    watchlist.push({
      title: "Watchlist screening",
      fields: {
        List: "Market surveillance review",
        Status: "Possible match",
        "Match score": "78 / 100",
        "Hit date": "17 Nov 2026",
        Remarks: "Name similarity only. Identity unconfirmed.",
      },
    });
    cases.push({
      title: "Filing dispute",
      fields: {
        Court: "Securities Appellate Tribunal",
        "Case number": "DEMO/26/" + ref,
        Role: "Respondent",
        Filed: "04 Sep 2026",
        Status: "Pending",
      },
    });
  }
  if (data.action) {
    cases.push({
      title: "Disclosure appeal",
      fields: {
        Court: "Securities Appellate Tribunal",
        "Case number": "DEMO/25/" + ref,
        Role: "Appellant",
        Filed: "06 Sep 2025",
        Status: "Disposed",
        "Disposal date": "11 Mar 2026",
      },
    });
    actions.push({
      title: "Enforcement action",
      fields: {
        Authority: "SEBI",
        Order: "DEMO/24/" + ref,
        Action: "Monetary penalty",
        Date: "18 Dec 2024",
        Amount: "₹1,00,000",
        Status: "Closed",
        Summary: "Delayed disclosure of holdings",
      },
    });
  }
  const counts = {
    "Watchlist matches": String(watchlist.length),
    "Court cases": String(cases.length),
    "Enforcement actions": String(actions.length),
  };
  return { counts, records: [...watchlist, ...cases, ...actions] };
}

// Consolidated mock read model. Only the requested person's details cross the
// server/client boundary. Relationship edges use stable public IDs for navigation.
export function getProfile(id: string): Profile | undefined {
  const index = directory.findIndex((p) => p.id === id);
  if (index < 0) return;
  const person = directory[index];
  const data = fixtures[id];
  const ref = id.slice(2);
  const connections = network(index, data);
  const { counts, records } = regulatory(data, ref);
  const [promoter, holding, signatory, board] = data.companyIndexes.map((i) => companies[i]);
  const email = person.name.toLowerCase().replace(" ", ".") + "@example.org";
  const history: Fields = {};
  data.scores.forEach((value, i) => {
    history[months[i] + " 2026"] = value + " / 100";
  });

  const events: RecordGroup[] = [
    {
      title: "Shareholding updated",
      fields: {
        Date: "09 Dec 2026",
        Entity: holding,
        Details: "Equity holding recorded at " + data.stake + "%",
        Source: "Exchange filing",
      },
    },
    ...(data.review
      ? [
          {
            title: "Watchlist screening",
            fields: {
              Date: "17 Nov 2026",
              Details: "Possible name match pending review",
              Source: "Watchlist",
            },
          },
        ]
      : []),
    {
      title: "Annual return filed",
      fields: {
        Date: "21 Oct 2026",
        Entity: promoter,
        Details: "Promoter status confirmed",
        Source: "MCA",
      },
    },
    {
      title: "Board appointment",
      fields: { Date: "23 Aug 2024", Entity: board, Details: "Appointed as director", Source: "MCA" },
    },
    {
      title: "Signing authority granted",
      fields: {
        Date: "10 Jan 2023",
        Entity: signatory,
        Details: "Authorised signatory recorded",
        Source: "Annual return",
      },
    },
  ];
  return {
    person,
    risk: { scores: data.scores, label: data.label, counts },
    sections: {
      Identity: [
        {
          title: "Personal details",
          fields: {
            "Full name": person.name,
            "Date of birth": data.dob,
            Nationality: "Indian",
            Gender: data.gender,
            "Country of residence": "India",
            "Person ID": id,
            "Record status": "Active",
          },
        },
        {
          title: "Identifiers",
          fields: {
            PAN: "•••••" + ref.slice(1) + "X",
            DIN: "••••" + ref.slice(-4),
            "Issuing country": "India",
            "Verification status": "Verified",
            Source: "MCA",
          },
        },
        {
          title: "Contact details",
          fields: {
            "Personal email": email,
            Mobile: "+91 ••••• •" + ref.slice(-4),
            "Work email": "office." + ref + "@example.org",
            "Social handle": "@demo_" + ref,
            Website: "example.org/demo/" + ref,
          },
        },
        {
          title: "Residential address",
          fields: {
            Address: data.street,
            City: person.city,
            State: person.state,
            Country: "India",
            "Primary address": "Yes",
            "Last verified": "21 Oct 2026",
          },
        },
      ],
      Relationships: connections,
      Holdings: [
        {
          title: holding,
          fields: {
            Holding: "Direct",
            Instrument: "Equity",
            Shares: (data.stake * 10000).toLocaleString("en-IN"),
            Ownership: data.stake + "%",
            "Voting rights": data.stake + "%",
            "Pledged shares": "0",
            "Acquisition date": "02 Apr 2021",
            "As of": "09 Dec 2026",
            Source: "Exchange filing",
          },
        },
        {
          title: "Control profile",
          fields: {
            "Board seats": "1",
            "Linked companies": "4",
            Promoter: promoter,
            "Board position": board,
            "Signing authority": signatory,
            "Control mechanisms": "Board position, shareholding, signatory power",
          },
        },
        {
          title: "Ownership chain",
          fields: {
            Owner: person.name,
            "Target entity": holding,
            "Chain depth": "1",
            "Effective ownership": data.stake + "%",
            "Beneficial interest declared": "Yes",
          },
        },
      ],
      Regulatory: [
        {
          title: "Risk indicators",
          fields: {
            "Risk label": data.label,
            ...counts,
            "Politically exposed": "No",
            Sanctions: "No",
            "Adverse media": "No",
            "Director disqualification": "No",
            "Wilful defaulter": "No",
            "Fugitive economic offender": "No",
            "Insolvency link": "No",
            "Shell entity link": "No",
          },
        },
        { title: "Risk score history", fields: history },
        ...records,
      ],
      Timeline: events,
      Sources: [
        {
          title: "Corporate records",
          fields: {
            System: "MCA",
            Document: promoter + " · Annual return",
            Reference: "AR-26-" + ref,
            Date: "21 Oct 2026",
            Covers: "Identity, directorships and company roles",
          },
        },
        {
          title: "Exchange filing",
          fields: {
            System: "Stock exchange",
            Document: holding + " · Shareholding pattern",
            Reference: "SH-26-" + ref,
            Date: "09 Dec 2026",
            Covers: "Equity interests and voting rights",
          },
        },
        {
          title: "Internal analysis",
          fields: {
            System: "Demo surveillance records",
            Date: "10 Dec 2026",
            Reference: "SR-26-" + ref,
            Covers: "Contact data, network links and mock risk history",
            Classification: "Internal",
            "Review status": data.review ? "Under review" : "Reviewed",
          },
        },
        ...(data.review
          ? [
              {
                title: "Screening and litigation",
                fields: {
                  System: "Watchlist and tribunal records",
                  Date: "17 Nov 2026",
                  Reference: "WL-26-" + ref,
                  Covers: "Possible matches and court records",
                },
              },
            ]
          : []),
        ...(data.action
          ? [
              {
                title: "Regulatory order",
                fields: {
                  System: "SEBI",
                  Date: "18 Dec 2024",
                  Reference: "DEMO/24/" + ref,
                  Covers: "Disclosure penalty",
                },
              },
            ]
          : []),
      ],
    },
  };
}
