"use client";

import PasswordGate from "@/components/PasswordGate";
import PinewoodsDirectory from "@/components/PinewoodsDirectory";

export default function Home() {
  return (
    <PasswordGate>
      <PinewoodsDirectory />
    </PasswordGate>
  );
}
