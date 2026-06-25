import { Header } from "@/components/layout/Header";
import { MockRoomGraph } from "@/components/demo/MockRoomGraph";

export const metadata = {
  title: "Demo — Rooms",
};

export default function DemoPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-0 w-full flex-1 flex-col">
        <MockRoomGraph />
      </main>
    </>
  );
}
