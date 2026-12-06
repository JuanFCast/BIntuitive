import PlusGate from "@/components/PlusGate";
import WordBridgeGame from "./WordBridgeGame";

export const metadata = {
  title: "Word Bridge · BIntuitive",
  description:
    "Practice English or Spanish: match words with their translation, listen to them and build whole sentences.",
};

export default function WordBridgeGamePage() {
  return (
    <PlusGate>
      <WordBridgeGame />
    </PlusGate>
  );
}
