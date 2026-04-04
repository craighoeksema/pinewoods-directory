"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
  MapPin,
  Users,
  Home,
  Shield,
  UtensilsCrossed,
  BookOpen,
  X,
  Menu,
  ArrowUp,
} from "lucide-react";

// InitialsAvatar component
const InitialsAvatar = ({ first, last, size = 40 }) => {
  const initials = `${(first || "")[0] || ""}${(last || "")[0] || ""}`.toUpperCase();
  // Generate a consistent color from the name
  const colors = ["#7B9669", "#6C8480", "#8B7355", "#5C7A4F", "#4A6741", "#7A8B6F", "#6B8E7B", "#8C7B6B"];
  const hash = (first + last).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const bg = colors[hash % colors.length];
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-white select-none"
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
};

// Data embedded directly in component
const COTTAGES = [
  {
    number: "02",
    name: "Geupel Cottage",
    address: "151 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1880,
    households: [
      {
        primary: {
          first: "Carl",
          last: "Geupel",
          email: "carl@geupel.org",
          phone: "413.584.5413",
          address: "Four Crescent Street, Northhampton, MA 01060",
        },
        spouse: { first: "Janie", last: "Vanpee" },
        children: [
          {
            first: "Noah",
            last: "Geupel",
            relation: "Son",
            email: "noah@geupel.org",
            phone: "413.313.8544",
          },
        ],
      },
      {
        primary: {
          first: "Noah",
          last: "Geupel",
          email: "noah@geupel.org",
          phone: "413.313.8544",
          address: "175 Walnut St., Wellesley, MA 02481",
        },
        spouse: { first: "Sara", last: "Davis", email: "smdavis0122@gmail.com", phone: "626.826.9874" },
        children: [{ first: "Griffin", last: "Davis Geupel", relation: "Son", dob: "2024" }],
      },
      {
        primary: {
          first: "John",
          last: "Geupel",
          email: "john@geupel.org",
          phone: "480.488.1668",
          address: "Mile Nine Alexander Creek, Anchorage, AK 99695",
        },
        children: [
          { first: "Abraham", last: "Geupel", relation: "Son", email: "abe@geupel.org" },
          { first: "Benjamin", last: "Geupel", relation: "Son" },
        ],
      },
      {
        primary: {
          first: "Geoffrey",
          last: "Geupel",
          email: "geoff@geupel.org",
          phone: "415.613.1471",
          address: "580 Evergreen, P.O. Box 207, Bolinas, CA 94924",
        },
        spouse: { first: "Janet", last: "Kjelmyr" },
        children: [
          {
            first: "Ava",
            last: "Kjelmyr Geupel",
            relation: "Daughter",
            email: "ava@geupel.org",
            phone: "415.533.0131",
          },
          {
            first: "Lena",
            last: "Gage Geupel Brown",
            relation: "Daughter",
            email: "lena@geupel.org",
            phone: "415.533.0132",
          },
        ],
      },
      {
        primary: {
          first: "Erik",
          last: "Geupel",
          email: "erik@geupel.org",
          phone: "44 7549 526287",
          address: "48 Barlow Moor Road, Didsbury Manchester M20 2GJ, UK",
        },
        spouse: { first: "Amanda", last: "Rooth-Geupel", email: "amanda@geupel.org" },
        children: [
          { first: "Otto", last: "James Geupel", relation: "Son", email: "otto@geupel.org" },
          { first: "Georgia", last: "Elise Geupel", relation: "Daughter" },
          { first: "Felix", last: "Carl Geupel", relation: "Son", dob: "2005" },
        ],
      },
    ],
  },
  {
    number: "03",
    name: "Schultz Cottage",
    address: "149 Old Stage Road, Roscommon, MI 48653",
    phone: "989.821.5338",
    year: 1901,
    households: [
      {
        primary: {
          first: "Elizabeth (Beth)",
          last: "A. Schultz",
          email: "eschultz@ku.edu",
          phone: "785.842.1305",
          address: "1545 University Drive, Lawrence, KS 66044",
        },
      },
      {
        primary: {
          first: "Howard (Howie)",
          last: "Schultz",
          email: "howieandtammy@comcast.net",
          phone: "810.655.2738",
          address: "5131 Highpoint Dr., Swartz Creek, MI 48473",
        },
        spouse: { first: "Tamra (Tammy)", last: "Schultz", email: "howieandtammy@comcast.net" },
        children: [
          {
            first: "Martha",
            last: "Janson [Schultz]",
            relation: "Daughter",
            email: "marthaavery07@gmail.com",
            phone: "810.730.9560",
          },
          {
            first: "Lucy",
            last: "Hightree [Schultz]",
            relation: "Daughter",
            email: "lucyhightree@gmail.com",
            phone: "810.444.4770",
          },
        ],
      },
    ],
  },
  {
    number: "04",
    name: "Kohring-Hoey-Highberger Cottage",
    address: "147 Old State Road, Roscommon, MI 48653",
    phone: null,
    year: 1879,
    households: [
      {
        primary: {
          first: "Jane",
          last: "Hoey",
          email: "hoeyj3003@gmail.com",
          phone: "586.506.5760",
          address: "4605 Governor Drive #218, San Diego, CA 92122",
        },
        children: [
          {
            first: "Anne",
            last: "Cass",
            relation: "Daughter",
            email: "annedcass@gmail.com",
            phone: "858.357.5008",
          },
          {
            first: "John",
            last: "Hoey",
            relation: "Son",
            email: "johnwhoey@outlook.com",
            phone: "206.801.7836",
          },
        ],
      },
      {
        primary: {
          first: "Mary",
          last: "Highberger",
          email: "mkhigh141@gmail.com",
          phone: "828.243.1157",
          address: "141 Country Ridge Road, Hendersonville, NC 28739",
        },
      },
      {
        primary: {
          first: "John",
          last: "Kohring",
          email: "johnkohring@gmail.com",
          phone: "617.377.8303",
          address: "45 University Avenue SE #901, Minneapolis, MN 55414",
        },
        children: [{ first: "Henry", last: "Kohring", relation: "Son", email: "hkohring@gmail.com", phone: "563.582.5747" }],
      },
    ],
  },
  {
    number: "05",
    name: "Schirmer-Geupel-Bishop-Tinkham Cottage",
    address: "145 Old Stage Road, Roscommon, MI 48653",
    phone: "989.821.6833",
    year: 1919,
    households: [
      {
        primary: {
          first: "Bruce",
          last: "Bishop",
          email: "brucearnoldbishop@gmail.com",
          phone: "517.242.2572",
          address: "2116 Aspenwood Dr., Holt, MI 48842",
        },
        spouse: { first: "Lynn", last: "Bishop", phone: "517.242.3594" },
        children: [
          {
            first: "Emily Marie",
            last: "Bishop",
            relation: "Daughter",
            email: "emilymarie.2116@gmail.com",
            phone: "517.505.7182",
          },
          {
            first: "Mark Leon",
            last: "Bishop",
            relation: "Son",
            email: "mbishop1990@gmail.com",
            phone: "734.796.7074",
          },
          {
            first: "Taylor Mitchell",
            last: "Bishop",
            relation: "Son",
            email: "bishopmtaylor@gmail.com",
            phone: "517.898.7121",
          },
        ],
      },
      {
        primary: {
          first: "Ann T.",
          last: "Tinkham",
          email: "timmytink@hotmail.com",
          phone: "303.483.8236",
          address: "3970-M Colorado Ave, Boulder, CO 80303",
        },
        children: [
          { first: "Adam", last: "Tinkham", relation: "Son", email: "adamtinkham@gmail.com", phone: "626.314.4018" },
          { first: "Andrew (Andy)", last: "Tinkham", relation: "Son", email: "andytinkham@gmail.com", phone: "319.400.6490" },
          { first: "Amy", last: "Tinkham", relation: "Daughter", email: "amy.tinkham@gmail.com", phone: "818.624.5531" },
        ],
      },
    ],
  },
  {
    number: "08",
    name: "Foster Cottage",
    address: "139 Old Stage Road, Roscommon, MI 48654",
    phone: "989.821.6076",
    year: 1991,
    households: [
      {
        primary: {
          first: "Joseph (Jody)",
          last: "Foster",
          email: "elpavoreal@aol.com",
          phone: "315.692.2055",
          address: "4881 Firethorn Circle, Manlius, NY 13104",
        },
        spouse: { first: "Rosa", last: "Foster" },
        children: [
          { first: "Gabriela Lloyd", last: "Foster", relation: "Daughter", email: "gabrielafoster7@gmail.com" },
          { first: "Joseph (Nico)", last: "Nicolas", relation: "Son" },
        ],
      },
      {
        primary: {
          first: "Thomas (Tommy) B.",
          last: "Foster",
          email: "thomasbfoster@verizon.net",
          phone: "412.885.4274",
          address: "465 Miranda Road, Pittsburgh, PA 15241",
        },
        spouse: { first: "Angela", last: "Foster" },
        children: [{ first: "Catherine Joy", last: "Foster", relation: "Daughter", dob: "2013" }],
      },
      {
        primary: {
          first: "Marion",
          last: "Foster",
          email: "maricolbmarion33@gmail.com",
          phone: "617.945.7221",
          address: "66 Sherman Street #204, Cambridge, MA 02140",
        },
      },
    ],
    friendsAndFamily: [
      {
        first: "Marlene",
        last: "Plum",
        phone: "313.398.7052",
        address: "2109 Laurome Drive, Royal Oak, MI 48073",
      },
    ],
  },
  {
    number: "10",
    name: "Sinclair-Bennett Cottage",
    address: "135 Old Stage Road, Roscommon, MI 48653",
    phone: "989.821.9103",
    year: 1880,
    households: [
      {
        primary: {
          first: "Frank",
          last: "Bennett",
          email: "frankbennett65@gmail.com",
          phone: "303.757.2930",
          address: "1844 S. Pontiac Way, Denver, CO 80224",
        },
        spouse: { first: "Carla", last: "Bennett", email: "carlasbennett@gmail.com" },
        children: [
          {
            first: "Sean",
            last: "Bennett",
            relation: "Son",
            email: "thatguy30378@gmail.com",
            phone: "303.257.5791",
          },
          {
            first: "Heather",
            last: "Matthews Reeder [Bennett]",
            relation: "Daughter",
            email: "hmbdvm@yahoo.com",
            phone: "303.495.0698",
          },
          {
            first: "Rachel",
            last: "Bennett Barnes [Bennett]",
            relation: "Daughter",
            email: "rcbarnes33@msn.com",
            phone: "303.573.7282",
          },
        ],
      },
      {
        primary: {
          first: "Paul",
          last: "Bennett",
          email: "paul@paulbennett.us",
          phone: "202.288.1597",
          address: "7608 Savannah Drive, Bethesda, MD 20817",
        },
        spouse: { first: "Carol", last: "Herndon", email: "carol@carolherndon.com", phone: "301.469.5970" },
        children: [
          {
            first: "Rebecca",
            last: "Bunting [Bennett]",
            relation: "Daughter",
            email: "rlbunting@hotmail.com",
            phone: "267.234.4372",
          },
          { first: "Andrei", last: "Israel", relation: "Son", email: "aisrael77@yahoo.com" },
        ],
      },
      {
        primary: {
          first: "Gerald (Geb)",
          last: "Bennett",
          email: "gdbennett2@gmail.com",
          phone: "(4161) 461-0895",
          address: "Gruthweg 11, Muttenz CH 4132, Switzerland",
        },
        children: [
          {
            first: "Jonathan",
            last: "Bennett",
            relation: "Son",
            email: "jonbennett@gmx.ch",
            phone: "(4131) 331-0478",
          },
          { first: "Lucas", last: "Bennett", relation: "Son", email: "lucasbennett@gmx.ch", phone: "(4161) 321-8511" },
        ],
      },
    ],
  },
  {
    number: "11",
    name: "Dewey Cottage",
    address: "133 Old Stage Road, Roscommon, MI 48653",
    phone: "989.821.6403",
    year: 1909,
    households: [
      {
        primary: {
          first: "Martha (Marty)",
          last: "Sperry Dewey",
          email: "mdewey1635@gmail.com",
          phone: "616.676.2716",
          address: "1635 River Oaks Dr., SE, Ada, MI 49301",
        },
        spouse: { first: "Charles (Nick)", last: "Nichols Dewey, Jr.", email: "cndewey@icloud.com" },
        children: [
          {
            first: "Carolynn (Carolynn)",
            last: "Dewey McNamara",
            relation: "Daughter",
            email: "cdbnaper@Gmail.com",
            phone: "630.699.0914",
          },
          {
            first: "David Sperry",
            last: "Dewey",
            relation: "Son",
            email: "dsdewey@brownstonerlty.com",
            phone: "847.480.9431",
          },
          {
            first: "Dale Nichols",
            last: "Dewey",
            relation: "Son",
            email: "dnd@snet.net",
            phone: "203.570.3333",
          },
        ],
      },
    ],
  },
  {
    number: "12",
    name: "Taggart-DeVoe Cottage",
    address: "131 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1940,
    households: [
      { primary: { first: "Leesy", last: "Taggart", email: "leesytag@gmail.com", phone: "510.326.7678" } },
      { primary: { first: "Rebecca", last: "Taggart", email: "mikkela@aol.com", phone: "415.505.7192" } },
    ],
  },
  {
    number: "13",
    name: "Taggart-Fitzsimmons Cottage",
    address: "129 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1909,
    households: [
      { primary: { first: "Elizabeth (Bitsy)", last: "Fitzsimmons", email: "bitsfitz@aol.com", phone: "772.232.6799" } },
      {
        primary: {
          first: "Robert",
          last: "Fitzsimmons, Jr.",
          email: "rfitzsimmons@nc.rr.com",
          phone: "919.363.4496",
        },
        spouse: {
          first: "Susan",
          last: "Fitzsimmons",
          email: "susan@sfitzsimmons.com",
          phone: "404.731.5556",
        },
      },
      { primary: { first: "Linda", last: "Taggart", email: "linda.taggart@smithwm.com", phone: "727.692.8835" } },
      {
        primary: {
          first: "John",
          last: "Eubanks",
          email: "jeubanks@sniffenlaw.com",
          phone: "561.721.4002",
        },
        spouse: { first: "Katherine", last: "Eubanks", email: "jkeubanks@aol.com", phone: "561.358.1869" },
      },
    ],
  },
  {
    number: "14&15",
    name: "Cline-Taylor Cottage",
    address: "127 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1909,
    households: [
      { primary: { first: "Eric", last: "Cline", email: "erictagcline@gmail.com", phone: "231.944.5753" } },
      { primary: { first: "Mary", last: "Taylor", email: "mary@marytaylorsculpture.com", phone: "585.624.9760" } },
      { primary: { first: "Joseph", last: "Taylor", email: "jatilewrite@yahoo.com", phone: "707.433.8022" } },
      {
        primary: {
          first: "Kelly",
          last: "Waltman",
          email: "kellywaltman@gmail.com",
          phone: "317.435.4398",
        },
        spouse: { first: "Jeff", last: "Waltman", email: "jwaltman@us.medical.canon", phone: "317.730.3295" },
      },
    ],
  },
  {
    number: "16&17",
    name: "E.B. Taggart Cottage",
    address: "123 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1926,
    households: [
      { primary: { first: "Jerome", last: "Kerns", email: "jmkerns104@aol.com", phone: "812.374.7767" } },
      { primary: { first: "Jeremiah", last: "Baumgartel", email: "jerbaum@gmail.com", phone: "505.239.1496" } },
      {
        primary: {
          first: "John",
          last: "Lyons",
          email: "simlyons9@aol.com",
          phone: "503.241.9030",
        },
        spouse: {
          first: "Barbara",
          last: "Lyons-Hall",
          email: "barbara.hall@mac.com",
          phone: "408.557.8271",
        },
      },
      { primary: { first: "Laura", last: "Peuse", email: "lpeuse@frontier.com", phone: "712.830.1415" } },
    ],
  },
  {
    number: "18",
    name: "DeVoe Cottage",
    address: "121 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1982,
    households: [
      { primary: { first: "Curt", last: "DeVoe", email: "cdevoe60@gmail.com", phone: "317.407.6676" } },
      { primary: { first: "Lynn", last: "DeVoe", email: "devo5@comcast.net", phone: "317.979.4596" } },
    ],
  },
  {
    number: "19",
    name: "Lawrence Cottage",
    address: "119 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1903,
    households: [
      {
        primary: {
          first: "Duncan",
          last: "Lawrence",
          email: "duncandlawrence@hotmail.com",
          phone: "586.703.5963",
          address: "1202 Esther Court, Roscommon, MI 48653",
        },
        spouse: { first: "Louisa", last: "Lawrence", email: "fourpointe@ameritech.net", phone: "517.937.8046" },
      },
      {
        primary: {
          first: "Jean",
          last: "Lawrence",
          email: "martinrecycle@yahoo.com",
          phone: "989.745.2039",
        },
      },
      {
        primary: {
          first: "Kathleen",
          last: "Lawrence",
          email: "kathleenjlawrence@gmail.com",
          phone: "248.396.5976",
        },
      },
      {
        primary: {
          first: "Hugh",
          last: "Lawrence",
          email: "higgins.sailor@gmail.com",
          phone: "517.937.7663",
        },
      },
      {
        primary: {
          first: "Jordan",
          last: "Lawrence",
          email: "Jlawrence08@gmail.com",
          phone: "248.832.0193",
        },
      },
    ],
  },
  {
    number: "20",
    name: "Fink Cottage",
    address: "117 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1915,
    households: [
      { primary: { first: "John", last: "Fink", email: "giannifink@gmail.com", phone: "805.565.7988" } },
      { primary: { first: "Andrew", last: "Fink", email: "afink78@gmail.com", phone: "917.496.3270" } },
    ],
  },
  {
    number: "21",
    name: "Phillips Cottage",
    address: "115 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1958,
    households: [
      { primary: { first: "Stanford", last: "Phillips", email: "Stanchuckphill@gmail.com", phone: "770.318.3957" } },
      { primary: { first: "Lindsay", last: "Phillips", email: "lindseyphillips@mac.com", phone: "404.787.8070" } },
    ],
  },
  {
    number: "22",
    name: "Cochran-Sloan-Fitzgerald Cottage",
    address: "113 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1910,
    households: [
      { primary: { first: "Frank", last: "Cochran", email: "fbcochran@comcast.net", phone: "203.500.8447" } },
      {
        primary: {
          first: "Anne",
          last: "Sloan",
          email: "asloan1942@comcast.net",
          phone: "410.268.4284",
        },
        children: [
          {
            first: "Ian",
            last: "Sloan",
            relation: "Son",
            email: "anacortesrigging@gmail.com",
            phone: "360.707.1477",
          },
        ],
      },
      { primary: { first: "Stephanie", last: "FitzGerald", email: "sfitzgerald1@comcast.net", phone: "203.500.7777" } },
      {
        primary: {
          first: "Marian",
          last: "Wattenbarger",
          email: "mcwattenbarger@comcast.net",
          phone: "732.371.9977",
        },
        children: [
          {
            first: "Matthew",
            last: "Wattenbarger",
            relation: "Son",
            email: "mwattenbarger@gmail.com",
            phone: "718.612.6505",
          },
          {
            first: "Joel",
            last: "Wattenbarger",
            relation: "Son",
            email: "joel.wattenbarger@gmail.com",
            phone: "718.288.6601",
          },
          {
            first: "Blake",
            last: "Wattenbarger",
            relation: "Son",
            email: "bwattenbarger@comcast.net",
            phone: "732.610.1943",
          },
        ],
      },
    ],
  },
  {
    number: "23",
    name: "Loomis-Wilson-Greenleaf Cottage",
    address: "111 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1913,
    households: [
      {
        primary: {
          first: "Nancy",
          last: "Greenleaf",
          email: "greenleaf.nancy@gmail.com",
          phone: "207.522.0178",
        },
      },
      { primary: { first: "Daniel", last: "Wilson", email: "g4dan@earthlink.net", phone: "512.482.0998" } },
      {
        primary: { first: "Gilbert", last: "Loomis", email: "rip@flagon.com", phone: "410.695.0544" },
        spouse: { first: "Carmela", last: "Loomis", email: "carmela@flagon.com" },
      },
      { primary: { first: "Aldrich", last: "Humphrey", email: "ajhumphrey@comcast.net", phone: "508.636.3201" } },
      { primary: { first: "George", last: "Murer", email: "zang85@hotmail.com", phone: "917.992.1011" } },
    ],
  },
  {
    number: "24",
    name: "Will-Wade Cottage",
    address: "109 Old Stage Road, Roscommon, MI 48653",
    phone: null,
    year: 1900,
    households: [
      {
        primary: {
          first: "Philip",
          last: "Will",
          email: "phil@prodomus.com",
          phone: "860.232.5253",
          address: "Hartford, CT",
        },
        spouse: { first: "Karen", last: "Will", email: "kcpwill@gmail.com", phone: "860.680.4692" },
        children: [
          {
            first: "Kayden",
            last: "Will",
            relation: "Son",
            email: "kaydenwill@gmail.com",
            phone: "802.598.6121",
          },
          {
            first: "Bryn",
            last: "Will",
            relation: "Daughter",
            email: "brynmeli@gmail.com",
            phone: "+41 (0)79 538 76 40",
          },
        ],
      },
      {
        primary: {
          first: "Michael",
          last: "Wade",
          email: "mwade802@gmail.com",
          phone: "802.430.4219",
        },
        spouse: { first: "Lauris", last: "Wade", email: "ltrain1@mac.com", phone: "802.379.8060" },
        children: [
          {
            first: "Elizabeth",
            last: "Wade",
            relation: "Daughter",
            email: "jwwandeww@gmail.com",
            phone: "702.963.8448",
          },
          { first: "Lin", last: "Wade", relation: "Son", email: "Lowade@mac.com", phone: "802.379.8090" },
          {
            first: "Killian",
            last: "Wade",
            relation: "Son",
            email: "kwade428@gmail.com",
            phone: "808.765.8782",
          },
        ],
      },
      {
        primary: {
          first: "Craig",
          last: "Hoeksema",
          email: "craig.hoeksema@gmail.com",
          phone: "616.307.0244",
        },
        spouse: { first: "Colleen (Coe)", last: "Hoeksema", email: "coe.will@gmail.com", phone: "860.680.4691" },
      },
      {
        primary: {
          first: "John",
          last: "Wade",
          email: "jwwandeww@gmail.com",
          phone: "702.963.8448",
        },
        spouse: { first: "Elizabeth", last: "Wade" },
        children: [
          {
            first: "Jacqueline",
            last: "Wade",
            relation: "Daughter",
            email: "jacquelinejwade@icloud.com",
            phone: "219.742.9233",
          },
          {
            first: "Trevor",
            last: "Wade",
            relation: "Son",
            email: "trevorswade@icloud.com",
            phone: "219.742.8253",
          },
          {
            first: "Aislinn",
            last: "Wade",
            relation: "Daughter",
            email: "aislinnwade@icloud.com",
            phone: "219.742.9527",
          },
        ],
      },
      {
        primary: {
          first: "Edmund",
          last: "Mullin",
          email: "epatrickmullin@gmail.com",
          phone: "319.432.1411",
        },
        spouse: { first: "Kaitlyn", last: "Mullin", email: "kaitlyn.t.mullin@gmail.com", phone: "219.742.9079" },
      },
    ],
  },
];

const ASSOCIATION_STAFF = [
  {
    role: "Treasurer",
    first: "Geoffrey",
    last: "Geupel",
    email: "treasurer@pinewoodscamp.org",
    phone: "415.613.1471",
    address: "580 Evergreen, P.O Box 207, Bolinas, CA 94924",
  },
  {
    role: "President",
    first: "Duncan",
    last: "Lawrence",
    email: "president@pinewoodscamp.org",
    phone: "586.703.5963",
    address: "1202 Esther Court, Roscommon, MI 48653",
  },
  {
    role: "Secretary",
    first: "Katheryn (Kelly)",
    last: "Waltman",
    email: "Secretary@pinewoodscamp.org",
    phone: "317.435.4398",
    address: "531 Almond Creek Drive, Carmel, IN 46032",
  },
  {
    role: "Accountant",
    first: "Trevor",
    last: "Godwin",
    email: "tgodwin@bwbpc.com",
    phone: "989.772.1730",
    address: "Boge, Wybenga & Bradley, PC, 215 N Main St., Mt. Pleasant, MI 48858",
  },
  {
    role: "Caretaker",
    first: "Ed",
    last: "Babcock",
    email: "chazbabcock@yahoo.com",
    phone: "989.275.6060",
    cell: "989.390.6780",
    address: "10641 Deerheart Valley Road, Roscommon, MI 48653",
  },
  {
    role: "Dining Hall Manager",
    first: "Teresa",
    last: "Gothro",
    email: "dtthrow@live.com",
    phone: "989.390.0130",
    address: "200 73rd Ave #3, St. Pete Beach, FL 33706",
  },
];

const LOCAL_GOVERNMENT = [
  { name: "Animal Control", phone: "989.366.0260" },
  { name: "Central Dispatch (Non Emergency)", phone: "989.275.0911" },
  { name: "County Clerk", phone: "989.275.5923" },
  { name: "County Commissioners", phone: "989.275.8021" },
  { name: "Emergency Calls", phone: "911" },
  { name: "Gerrish Police - Non Emergency", phone: "989.821.5297" },
  {
    name: "Gerrish Township",
    phone: "989.821.9313",
    address: "2997 E. Higgins Lake Drive, Roscommon, MI 48653",
  },
  {
    name: "Lyon Township",
    phone: "989.821.9694",
    address: "7851 W. Higgins Lake Drive, PO Box 49, Roscommon, MI 48627",
  },
  { name: "Road Commission", phone: "989.366.0333" },
  {
    name: "Roscommon County",
    phone: "989.821.5207",
    address: "500 Lake Street, Roscommon, MI 48653",
  },
  { name: "Sheriff's Department", phone: "989.275.5101" },
  { name: "Spongy (Gypsy) Moth", phone: "989.275.7135" },
];

const LEADERSHIP = {
  boardOfDirectors: {
    members: ["Duncan Lawrence, President", "Geoff Geupel, Treasurer", "Kelly Waltman, Secretary"],
  },
  committees: [
    {
      name: "Building and Grounds",
      members: ["Duncan Lawrence, Chair", "Lindsay Phillips", "Eric Cline", "Michael Wade"],
    },
    {
      name: "Bylaws",
      members: ["Curt DeVoe, Chair", "Nick Dewey", "Jane Link Ferguson", "Phil Will"],
    },
    {
      name: "Communications",
      members: [
        "Pinewords: Coe Hoeksema",
        "Directory/Database: Kaitlyn Taylor Mullin / Craig Hoeksema",
        "Website: Erik Geupel and Felix Geupel",
      ],
    },
    {
      name: "Court Committee",
      members: ["Curt DeVoe, Chair", "Anne Cass", "Amanda Geupel", "Duncan Lawrence"],
    },
    {
      name: "Dining Hall",
      members: ["Louisa Lawrence, Chair", "Bitsy Fitzsimmons", "Kate Eubanks", "Kayden Will"],
    },
    { name: "Family Trees", members: ["Lucy Calvin Skeldon", "Amy McCreary Smith"] },
    { name: "Fire and Safety", members: ["Jean Lawrence"] },
    { name: "Legal", members: ["Nick Dewey", "Curt DeVoe"] },
    {
      name: "Library",
      members: ["Lucy Cochran, Chair", "Marion Foster", "Mary Highberger", "Marian Wattenbarger"],
    },
    {
      name: "Memorial Fund",
      members: ["Anne Cass, Chair", "Marion Foster", "Anne Sloan", "Karen Will"],
    },
    {
      name: "Nominating",
      members: ["Duncan Lawrence, Chair", "Gretchen Stanton", "Kayden Will", "Curt DeVoe"],
    },
    { name: "Pinewoods Dorm Committee", members: ["Paul Brown III, Chair"] },
    { name: "Roscommon Community Foundation", members: ["Kathy Lawrence"] },
    { name: "Trails", members: ["Lynn DeVoe", "Curt DeVoe", "Frank Cochran"] },
  ],
};

const DINING_HALL = {
  schedule: [
    {
      meal: "Breakfast",
      time: "8:15 am - 9:00 am",
      days: "Everyday",
      bells: "8:15 and 8:45",
    },
    {
      meal: "Lunch",
      time: "12:30 pm - 1:00 pm",
      days: "Everyday",
      bells: "12:00, 12:30 and 12:45",
    },
    {
      meal: "Dinner",
      time: "6:30 pm - 7:15 pm",
      days: "Mon, Tue, Thu, Fri, Sun",
      bells: "6:00, 6:30 and 7:00",
    },
    {
      meal: "Dinner (Saturday)",
      time: "6:30 - 7:30 pm",
      days: "Saturday",
      bells: "Last Call 7:15",
    },
    {
      meal: "No Dinner",
      time: "",
      days: "Wednesday (staff night off)",
      bells: "",
    },
  ],
  rates: [
    { meal: "Breakfast", adult: 9.8, youth: 6.8, child: 5.2 },
    { meal: "Lunch", adult: 11.65, youth: 8.4, child: 5.2 },
    { meal: "Dinner", adult: 18.95, youth: 13.95, child: 8.9 },
    { meal: "Daily", adult: 40.4, youth: 29.15, child: 19.3 },
  ],
  season: "Dinner Friday, June 20, 2025 through lunch Sunday, August 24, 2025",
  phone: "989.273.1111",
  email: "dininghall@Pinewoodscamp.org",
};

const CottageSVG = () => (
  <svg viewBox="0 0 200 180" className="w-full h-full" style={{ color: "currentColor" }}>
    {/* Main cottage body */}
    <rect x="40" y="80" width="120" height="60" fill="none" stroke="currentColor" strokeWidth="2" />

    {/* Roof */}
    <polygon points="40,80 100,30 160,80" fill="none" stroke="currentColor" strokeWidth="2" />

    {/* Chimney */}
    <rect x="110" y="40" width="12" height="40" fill="none" stroke="currentColor" strokeWidth="2" />

    {/* Door */}
    <rect x="85" y="120" width="30" height="40" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="112" cy="140" r="2" fill="currentColor" />

    {/* Left window */}
    <rect x="55" y="95" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="65" y1="95" x2="65" y2="115" stroke="currentColor" strokeWidth="1" />
    <line x1="55" y1="105" x2="75" y2="105" stroke="currentColor" strokeWidth="1" />

    {/* Right window */}
    <rect x="125" y="95" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="135" y1="95" x2="135" y2="115" stroke="currentColor" strokeWidth="1" />
    <line x1="125" y1="105" x2="145" y2="105" stroke="currentColor" strokeWidth="1" />

    {/* Year text - positioned below */}
    <text
      x="100"
      y="170"
      textAnchor="middle"
      fontSize="12"
      fill="currentColor"
      opacity="0.6"
      fontFamily="Georgia, serif"
    >
      {/* Year will be passed as prop or set dynamically */}
    </text>
  </svg>
);

const cottageName = (cottage) => {
  const short = cottage.name.replace(/ Cottage$/, "");
  return `${cottage.number} \u2013 ${short}`;
};

const CottageCard = ({ cottage, isExpanded, onToggle, scrollContainerRef }) => {
  const contentRef = useRef(null);

  return (
    <div
      className="border-b bg-white transition-all duration-300 ease-out"
      style={{ minHeight: isExpanded ? "auto" : "auto", borderColor: "#BAC8B1" }}
    >
      {/* Header - Always visible, clickable */}
      <button
        onClick={onToggle}
        className="w-full p-4 md:p-6 text-left transition-colors duration-200"
        style={{ borderBottom: "1px solid #BAC8B1" }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f4f7f2"}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
      >
        {/* MOBILE: icon stacked above name */}
        <div className="flex flex-col items-center gap-3 md:hidden">
          <div className="flex-shrink-0 flex flex-col items-center transition-all duration-300"
            style={{ width: isExpanded ? 48 : 80 }}>
            <div style={{ color: "#404E3B", width: "100%", height: "auto" }}>
              <CottageSVG />
            </div>
          </div>
          <div className="text-center w-full">
            <h3 className="font-serif font-bold" style={{ color: "#404E3B", fontSize: isExpanded ? "1rem" : "1.15rem" }}>
              {cottageName(cottage)}
            </h3>
            {!isExpanded && (
              <p className="text-xs mt-1" style={{ color: "#6C8480" }}>{cottage.address}</p>
            )}
          </div>
          <div style={{ color: "#7B9669" }}>
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>

        {/* DESKTOP: icon left, name right */}
        <div className="hidden md:flex items-center gap-6">
          <div className="flex-shrink-0 flex flex-col items-center transition-all duration-300"
            style={{ width: isExpanded ? 64 : 160 }}>
            <div style={{ color: "#404E3B", width: "100%", height: "auto" }}>
              <CottageSVG />
            </div>
            {!isExpanded && (
              <p className="text-xs mt-1" style={{ color: "#6C8480" }}>{cottage.year}</p>
            )}
          </div>
          <div className="flex-grow min-w-0">
            <h3 className="font-serif font-bold" style={{ color: "#404E3B", fontSize: isExpanded ? "1.1rem" : "1.4rem" }}>
              {cottageName(cottage)}
            </h3>
            {!isExpanded && (
              <p className="text-xs mt-2" style={{ color: "#6C8480" }}>{cottage.address}</p>
            )}
          </div>
          <div className="flex-shrink-0" style={{ color: "#7B9669" }}>
            {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
          </div>
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div ref={contentRef} className="p-6 space-y-6" style={{ backgroundColor: "#f4f7f2" }}>
          <div className="text-sm text-gray-700 space-y-1 pb-4" style={{ borderBottom: "1px solid #BAC8B1" }}>
            <p className="flex items-center gap-2">
              <MapPin size={16} className="flex-shrink-0" style={{ color: "#7B9669" }} />
              <span>{cottage.address}</span>
            </p>
            {cottage.phone && (
              <p className="flex items-center gap-2">
                <Phone size={16} className="flex-shrink-0" style={{ color: "#7B9669" }} />
                <a href={`tel:${cottage.phone}`} className="hover:underline" style={{ color: "#404E3B" }}>
                  {cottage.phone}
                </a>
              </p>
            )}
          </div>

          {/* Households */}
          <div className="space-y-4">
            {cottage.households.map((household, idx) => (
              <div key={idx} className="bg-white p-4 rounded-lg" style={{ border: "1px solid #BAC8B1" }}>
                {/* Household header with names and address */}
                <div className="mb-4 pb-4" style={{ borderBottom: "1px solid #E6E6E6" }}>
                  <p className="font-semibold text-gray-900">
                    {household.primary.first} {household.primary.last}
                    {household.spouse && (
                      <span>
                        <span className="font-normal" style={{ color: "#6C8480" }}> & </span>
                        {household.spouse.first} {household.spouse.last}
                      </span>
                    )}
                  </p>
                  {household.primary.address && (
                    <p className="text-xs mt-1" style={{ color: "#6C8480" }}>{household.primary.address}</p>
                  )}
                  {/* Contact info inline below header */}
                  <div className="flex flex-wrap gap-3 mt-2 text-xs">
                    {household.primary.email && (
                      <a
                        href={`mailto:${household.primary.email}`}
                        className="hover:underline"
                        style={{ color: "#404E3B" }}
                      >
                        {household.primary.email}
                      </a>
                    )}
                    {household.primary.phone && (
                      <a href={`tel:${household.primary.phone}`} className="hover:underline" style={{ color: "#404E3B" }}>
                        {household.primary.phone}
                      </a>
                    )}
                  </div>
                </div>

                {/* Individual household members */}
                <div className="space-y-3">
                  {/* Primary person */}
                  <div className="flex items-start gap-3">
                    <InitialsAvatar first={household.primary.first} last={household.primary.last} size={40} />
                    <div className="flex-grow min-w-0 pt-1">
                      <button
                        className="font-semibold text-gray-900 cursor-pointer hover:underline text-left"
                        style={{ color: "#404E3B" }}
                      >
                        {household.primary.first} {household.primary.last}
                      </button>
                      {household.primary.dob && (
                        <p className="text-xs mt-0.5" style={{ color: "#6C8480" }}>b. {household.primary.dob}</p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-2 text-xs md:flex-row flex-col">
                        {household.primary.email && (
                          <a
                            href={`mailto:${household.primary.email}`}
                            className="hover:underline"
                            style={{ color: "#404E3B" }}
                          >
                            {household.primary.email}
                          </a>
                        )}
                        {household.primary.phone && (
                          <a href={`tel:${household.primary.phone}`} className="hover:underline" style={{ color: "#404E3B" }}>
                            {household.primary.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Spouse */}
                  {household.spouse && (
                    <div className="flex items-start gap-3">
                      <InitialsAvatar first={household.spouse.first} last={household.spouse.last} size={40} />
                      <div className="flex-grow min-w-0 pt-1">
                        <button
                          className="font-semibold text-gray-900 cursor-pointer hover:underline text-left"
                          style={{ color: "#404E3B" }}
                        >
                          {household.spouse.first} {household.spouse.last}
                        </button>
                        {household.spouse.dob && (
                          <p className="text-xs mt-0.5" style={{ color: "#6C8480" }}>b. {household.spouse.dob}</p>
                        )}
                        <div className="flex flex-wrap gap-3 mt-2 text-xs md:flex-row flex-col">
                          {household.spouse.email && household.spouse.email !== household.primary.email && (
                            <a
                              href={`mailto:${household.spouse.email}`}
                              className="hover:underline"
                              style={{ color: "#404E3B" }}
                            >
                              {household.spouse.email}
                            </a>
                          )}
                          {household.spouse.phone && household.spouse.phone !== household.primary.phone && (
                            <a href={`tel:${household.spouse.phone}`} className="hover:underline" style={{ color: "#404E3B" }}>
                              {household.spouse.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Children */}
                  {household.children && household.children.length > 0 && (
                    <div className="space-y-3 ml-2 pt-2" style={{ borderTop: "1px solid #f0f0f0" }}>
                      {household.children.map((child, cidx) => (
                        <div key={cidx} className="flex items-start gap-3">
                          <InitialsAvatar first={child.first} last={child.last} size={40} />
                          <div className="flex-grow min-w-0 pt-1">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <button
                                className="font-semibold text-gray-900 cursor-pointer hover:underline"
                                style={{ color: "#404E3B" }}
                              >
                                {child.first} {child.last}
                              </button>
                              <span className="text-xs" style={{ color: "#6C8480" }}>({child.relation})</span>
                              {child.dob && (
                                <span className="text-xs" style={{ color: "#6C8480" }}>b. {child.dob}</span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-3 mt-2 text-xs md:flex-row flex-col">
                              {child.email && (
                                <a
                                  href={`mailto:${child.email}`}
                                  className="hover:underline"
                                  style={{ color: "#404E3B" }}
                                >
                                  {child.email}
                                </a>
                              )}
                              {child.phone && (
                                <a href={`tel:${child.phone}`} className="hover:underline" style={{ color: "#404E3B" }}>
                                  {child.phone}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const SearchResults = ({ searchQuery, results, onCottageClick }) => {
  if (!searchQuery) return null;

  if (results.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">No results found for &ldquo;{searchQuery}&rdquo;</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-stone-200">
      {results.map((result, idx) => (
        <div key={idx} className="p-4 bg-white hover:bg-stone-50 transition-colors">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-900">
                {result.person.first} {result.person.last}
              </p>
              <button
                onClick={() => onCottageClick(result.cottage.number)}
                className="text-sm font-serif hover:underline text-left"
                style={{ color: "#7B9669" }}
              >
                {cottageName(result.cottage)}
              </button>
            </div>
            <div className="text-right text-xs text-gray-600 space-y-1">
              {result.person.email && (
                <p>
                  <a
                    href={`mailto:${result.person.email}`}
                    className="hover:underline block"
                    style={{ color: "#404E3B" }}
                  >
                    {result.person.email}
                  </a>
                </p>
              )}
              {result.person.phone && (
                <p>
                  <a href={`tel:${result.person.phone}`} className="hover:underline block" style={{ color: "#404E3B" }}>
                    {result.person.phone}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const StaffCard = ({ staff }) => (
  <div className="bg-white p-4 rounded border border-stone-200">
    <p className="font-bold text-gray-800">{staff.role}</p>
    <p className="text-gray-700">
      {staff.first} {staff.last}
    </p>
    <div className="mt-2 space-y-1 text-xs text-gray-600">
      {staff.email && (
        <p className="flex items-center gap-2">
          <Mail size={14} className="flex-shrink-0 text-green-700" />
          <a href={`mailto:${staff.email}`} className="text-green-700 hover:underline break-all">
            {staff.email}
          </a>
        </p>
      )}
      {staff.phone && (
        <p className="flex items-center gap-2">
          <Phone size={14} className="flex-shrink-0 text-green-700" />
          <a href={`tel:${staff.phone}`} className="text-green-700 hover:underline">
            {staff.phone}
          </a>
        </p>
      )}
      {staff.cell && (
        <p className="flex items-center gap-2">
          <Phone size={14} className="flex-shrink-0 text-green-700" />
          <a href={`tel:${staff.cell}`} className="text-green-700 hover:underline">
            {staff.cell} (cell)
          </a>
        </p>
      )}
      {staff.address && (
        <p className="flex items-start gap-2">
          <MapPin size={14} className="flex-shrink-0 text-green-700 mt-0.5" />
          <span>{staff.address}</span>
        </p>
      )}
    </div>
  </div>
);

const FamilyTreeSection = () => {
  const [expandedCottagesTree, setExpandedCottagesTree] = useState({});

  const toggleCottageTree = (cottageNumber) => {
    setExpandedCottagesTree((prev) => ({
      ...prev,
      [cottageNumber]: !prev[cottageNumber],
    }));
  };

  return (
    <div className="space-y-6">
      {COTTAGES.map((cottage) => (
        <div key={cottage.number} className="bg-white rounded-lg border overflow-hidden" style={{ borderColor: "#BAC8B1" }}>
          {/* Cottage header */}
          <button
            onClick={() => toggleCottageTree(cottage.number)}
            className="w-full p-4 text-left font-semibold text-gray-900 flex items-center justify-between hover:bg-stone-50 transition-colors"
            style={{ color: "#404E3B" }}
          >
            <span className="font-serif">{cottageName(cottage)}</span>
            {expandedCottagesTree[cottage.number] ? <ChevronUp size={20} style={{ color: "#7B9669" }} /> : <ChevronDown size={20} style={{ color: "#7B9669" }} />}
          </button>

          {/* Family tree content */}
          {expandedCottagesTree[cottage.number] && (
            <div className="p-4 bg-stone-50" style={{ borderTop: "1px solid #BAC8B1" }}>
              <div className="space-y-6">
                {cottage.households.map((household, hIdx) => (
                  <div key={hIdx} className="space-y-2">
                    {/* Parent(s) */}
                    <div className="flex items-start gap-3">
                      <InitialsAvatar first={household.primary.first} last={household.primary.last} size={32} />
                      <div className="pt-0.5">
                        <button className="font-semibold text-gray-900 hover:underline text-sm" style={{ color: "#404E3B" }}>
                          {household.primary.first} {household.primary.last}
                        </button>
                        {household.primary.dob && (
                          <p className="text-xs" style={{ color: "#6C8480" }}>b. {household.primary.dob}</p>
                        )}
                      </div>
                    </div>

                    {household.spouse && (
                      <div className="flex items-start gap-3">
                        <InitialsAvatar first={household.spouse.first} last={household.spouse.last} size={32} />
                        <div className="pt-0.5">
                          <button className="font-semibold text-gray-900 hover:underline text-sm" style={{ color: "#404E3B" }}>
                            {household.spouse.first} {household.spouse.last}
                          </button>
                          {household.spouse.dob && (
                            <p className="text-xs" style={{ color: "#6C8480" }}>b. {household.spouse.dob}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Children - indented */}
                    {household.children && household.children.length > 0 && (
                      <div className="ml-6 space-y-2 mt-2">
                        {household.children.map((child, cIdx) => (
                          <div key={cIdx} className="flex items-start gap-3">
                            <InitialsAvatar first={child.first} last={child.last} size={32} />
                            <div className="pt-0.5">
                              <button className="font-semibold text-gray-900 hover:underline text-sm" style={{ color: "#404E3B" }}>
                                {child.first} {child.last}
                              </button>
                              <div className="flex gap-2 text-xs flex-wrap">
                                <span style={{ color: "#6C8480" }}>({child.relation})</span>
                                {child.dob && (
                                  <span style={{ color: "#6C8480" }}>b. {child.dob}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Info note */}
      <div className="p-4 rounded-lg border" style={{ backgroundColor: "#f4f7f2", borderColor: "#BAC8B1" }}>
        <p className="text-sm text-gray-700 italic">Full family tree visualization with cross-cottage relationships coming soon</p>
      </div>
    </div>
  );
};

const StaffSection = () => (
  <div className="space-y-8">
    {/* Association Info */}
    <div className="p-6 rounded-lg border" style={{ backgroundColor: "#f4f7f2", borderColor: "#BAC8B1" }}>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Pinewoods Association</h2>
      <div className="space-y-2 text-sm">
        <p className="flex items-start gap-2">
          <MapPin size={16} className="text-green-700 flex-shrink-0 mt-0.5" />
          <span>138 Old Stage Road, Roscommon, MI 48653</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone size={16} className="text-green-700 flex-shrink-0" />
          <a href="tel:989.273.1111" className="text-green-700 hover:underline">
            989.273.1111
          </a>
        </p>
      </div>
    </div>

    {/* Board of Directors */}
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Board of Directors</h2>
      <div className="space-y-4">
        {ASSOCIATION_STAFF.filter(s => ["President", "Treasurer", "Secretary"].includes(s.role)).map((staff, idx) => (
          <StaffCard key={idx} staff={staff} />
        ))}
      </div>
    </div>

    {/* Staff */}
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Staff</h2>
      <div className="space-y-4">
        {ASSOCIATION_STAFF.filter(s => !["President", "Treasurer", "Secretary"].includes(s.role)).map((staff, idx) => (
          <StaffCard key={idx} staff={staff} />
        ))}
      </div>
    </div>

    {/* Committees */}
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Committees</h2>
      <div className="space-y-4">
        {LEADERSHIP.committees.map((committee, idx) => (
          <div key={idx} className="bg-white p-4 rounded border border-stone-200">
            <p className="font-bold text-gray-800">{committee.name}</p>
            <ul className="mt-2 space-y-1">
              {committee.members.map((member, midx) => (
                <li key={midx} className="text-sm text-gray-700">
                  {member}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const DiningHallSection = () => (
  <div className="space-y-8">
    {/* Contact */}
    <div className="p-6 rounded-lg border" style={{ backgroundColor: "#f4f7f2", borderColor: "#BAC8B1" }}>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Dining Hall</h2>
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-2">
          <Phone size={16} className="text-green-700 flex-shrink-0" />
          <a href={`tel:${DINING_HALL.phone}`} className="text-green-700 hover:underline">
            {DINING_HALL.phone}
          </a>
        </p>
        <p className="flex items-center gap-2">
          <Mail size={16} className="text-green-700 flex-shrink-0" />
          <a href={`mailto:${DINING_HALL.email}`} className="text-green-700 hover:underline">
            {DINING_HALL.email}
          </a>
        </p>
        <p className="text-gray-700 mt-3">{DINING_HALL.season}</p>
      </div>
    </div>

    {/* Schedule */}
    <div>
      <h3 className="font-serif text-xl font-bold text-gray-800 mb-4">Meal Schedule</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2" style={{ backgroundColor: "#e8ede5", borderColor: "#7B9669" }}>
              <th className="p-3 text-left font-bold text-gray-800">Meal</th>
              <th className="p-3 text-left font-bold text-gray-800">Time</th>
              <th className="p-3 text-left font-bold text-gray-800">Days</th>
              <th className="p-3 text-left font-bold text-gray-800">Bells</th>
            </tr>
          </thead>
          <tbody>
            {DINING_HALL.schedule.map((row, idx) => (
              <tr key={idx} className="border-b border-stone-200 hover:bg-stone-50">
                <td className="p-3 font-semibold text-gray-900">{row.meal}</td>
                <td className="p-3 text-gray-700">{row.time}</td>
                <td className="p-3 text-gray-700">{row.days}</td>
                <td className="p-3 text-gray-700">{row.bells}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Rates */}
    <div>
      <h3 className="font-serif text-xl font-bold text-gray-800 mb-4">Meal Rates</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2" style={{ backgroundColor: "#e8ede5", borderColor: "#7B9669" }}>
              <th className="p-3 text-left font-bold text-gray-800">Meal</th>
              <th className="p-3 text-right font-bold text-gray-800">Adult</th>
              <th className="p-3 text-right font-bold text-gray-800">Youth (9-12)</th>
              <th className="p-3 text-right font-bold text-gray-800">Child (5-8)</th>
            </tr>
          </thead>
          <tbody>
            {DINING_HALL.rates.map((row, idx) => (
              <tr key={idx} className="border-b border-stone-200 hover:bg-stone-50">
                <td className="p-3 font-semibold text-gray-900">{row.meal}</td>
                <td className="p-3 text-right text-gray-700">${row.adult.toFixed(2)}</td>
                <td className="p-3 text-right text-gray-700">${row.youth.toFixed(2)}</td>
                <td className="p-3 text-right text-gray-700">${row.child.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const LocalInfoSection = () => (
  <div className="space-y-8">
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Emergency</h2>
      <div className="bg-red-50 p-6 rounded-lg border-2 border-red-300">
        <p className="text-lg font-bold text-red-700">
          <a href="tel:911" className="hover:underline">
            Call 911 for all emergencies
          </a>
        </p>
      </div>
    </div>

    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">Local Government Contacts</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LOCAL_GOVERNMENT.map((contact, idx) => (
          <div key={idx} className="bg-white p-4 rounded border border-stone-200">
            <p className="font-bold text-gray-800">{contact.name}</p>
            {contact.phone && (
              <p className="mt-2 flex items-center gap-2 text-sm">
                <Phone size={14} className="text-green-700 flex-shrink-0" />
                <a href={`tel:${contact.phone}`} className="text-green-700 hover:underline">
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.address && (
              <p className="mt-2 flex items-start gap-2 text-xs text-gray-600">
                <MapPin size={14} className="text-green-700 flex-shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function PinewoodsDirectory() {
  const [activeSection, setActiveSection] = useState("cottages");
  const [expandedCottages, setExpandedCottages] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const contentRef = useRef(null);

  // Handle scroll for "back to top" button
  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        setShowScrollTop(contentRef.current.scrollTop > 300);
      }
    };

    const element = contentRef.current;
    element?.addEventListener("scroll", handleScroll);
    return () => element?.removeEventListener("scroll", handleScroll);
  }, []);

  // Search functionality
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase();
    const results = [];

    COTTAGES.forEach((cottage) => {
      cottage.households.forEach((household) => {
        // Check primary person
        if (
          household.primary.first.toLowerCase().includes(query) ||
          household.primary.last.toLowerCase().includes(query) ||
          household.primary.email?.toLowerCase().includes(query) ||
          cottage.name.toLowerCase().includes(query)
        ) {
          results.push({
            person: household.primary,
            cottage: cottage,
          });
        }

        // Check spouse
        if (
          household.spouse &&
          (household.spouse.first.toLowerCase().includes(query) ||
            household.spouse.last.toLowerCase().includes(query) ||
            household.spouse.email?.toLowerCase().includes(query))
        ) {
          results.push({
            person: household.spouse,
            cottage: cottage,
          });
        }

        // Check children
        household.children?.forEach((child) => {
          if (
            child.first.toLowerCase().includes(query) ||
            child.last.toLowerCase().includes(query) ||
            child.email?.toLowerCase().includes(query)
          ) {
            results.push({
              person: child,
              cottage: cottage,
            });
          }
        });
      });
    });

    return results;
  }, [searchQuery]);

  const toggleCottage = (cottageNumber) => {
    setExpandedCottages((prev) => ({
      ...prev,
      [cottageNumber]: !prev[cottageNumber],
    }));
  };

  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isSearching = searchQuery.trim().length > 0;

  const navItems = [
    { id: "cottages", label: "Cottages", icon: Home },
    { id: "family-trees", label: "Family Trees", icon: BookOpen },
    { id: "staff", label: "Staff & Leadership", icon: Users },
    { id: "dining", label: "Dining Hall", icon: UtensilsCrossed },
    { id: "local", label: "Local Info", icon: Shield },
  ];

  const navigateToCottage = (cottageNumber) => {
    setSearchQuery("");
    setActiveSection("cottages");
    setExpandedCottages((prev) => ({ ...prev, [cottageNumber]: true }));
    // Scroll to cottage after a brief delay for render
    setTimeout(() => {
      const el = document.getElementById(`cottage-${cottageNumber}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: "#f4f7f2" }}>
      {/* Header */}
      <header className="shadow-lg sticky top-0 z-10" style={{ backgroundColor: "#404E3B", color: "#E6E6E6" }}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-serif text-2xl md:text-3xl font-bold">Pinewoods Association</h1>
            {/* Hamburger - mobile only */}
            <button
              className="md:hidden p-2 hover:bg-white/10 rounded"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <div className="flex items-center bg-white rounded-lg overflow-hidden">
              <Search size={20} className="ml-3 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search by name, email, or cottage..."
                className="flex-grow px-4 py-2 outline-none text-gray-900"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="pr-3 text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Navigation - Desktop: horizontal tabs */}
          <nav className="hidden md:flex gap-6 text-sm font-serif">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`pb-2 border-b-2 transition-colors flex items-center gap-2 ${
                  activeSection === id && !isSearching
                    ? "border-white text-white"
                    : "border-transparent text-stone-300 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>

          {/* Navigation - Mobile: dropdown */}
          {mobileMenuOpen && (
            <nav className="md:hidden flex flex-col gap-2 pt-3 pb-1" style={{ borderTop: "1px solid #6C8480" }}>
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setActiveSection(id); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded text-sm transition-colors ${
                    activeSection === id && !isSearching
                      ? "bg-white/10 text-white"
                      : "text-stone-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main
        ref={contentRef}
        className="flex-grow overflow-y-auto" style={{ background: "linear-gradient(to bottom, #f4f7f2, #ffffff)" }}
      >
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Search Results */}
          {isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-4">
                Search Results ({searchResults.length})
              </h2>
              <SearchResults searchQuery={searchQuery} results={searchResults} onCottageClick={navigateToCottage} />
            </div>
          )}

          {/* Cottages Section */}
          {activeSection === "cottages" && !isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">
                Cottages Directory
              </h2>
              <div className="bg-white rounded-lg shadow-sm overflow-hidden border" style={{ borderColor: "#BAC8B1" }}>
                {COTTAGES.map((cottage) => (
                  <div key={cottage.number} id={`cottage-${cottage.number}`}>
                    <CottageCard
                      cottage={cottage}
                      isExpanded={expandedCottages[cottage.number] || false}
                      onToggle={() => toggleCottage(cottage.number)}
                      scrollContainerRef={contentRef}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Family Trees Section */}
          {activeSection === "family-trees" && !isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">
                Family Trees
              </h2>
              <FamilyTreeSection />
            </div>
          )}

          {/* Staff Section */}
          {activeSection === "staff" && !isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">
                Staff & Leadership
              </h2>
              <StaffSection />
            </div>
          )}

          {/* Dining Hall Section */}
          {activeSection === "dining" && !isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">
                Dining Hall
              </h2>
              <DiningHallSection />
            </div>
          )}

          {/* Local Info Section */}
          {activeSection === "local" && !isSearching && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">
                Local Information
              </h2>
              <LocalInfoSection />
            </div>
          )}
        </div>
      </main>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 rounded-full shadow-lg transition-all duration-200 z-20" style={{ backgroundColor: "#404E3B", color: "#E6E6E6" }}
          aria-label="Scroll to top"
        >
          <ArrowUp size={24} />
        </button>
      )}
    </div>
  );
}
