import { Hero } from "../components/Hero";
import { Optimizer } from "../features/optimizer/Optimizer";
import { HomeInfo } from "../components/HomeInfo";

export default function Home() {
  return (
    <>
      <Hero />
      <Optimizer />
      <HomeInfo />
    </>
  );
}
