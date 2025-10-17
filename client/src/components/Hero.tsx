import { AspectRatio } from "@/components/ui/aspect-ratio";

export default function Hero() {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-green-600/90 z-10" />
      <AspectRatio ratio={3/1}>
        <img
          src="https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3"
          alt="Fitness workout"
          className="w-full h-full object-cover"
        />
      </AspectRatio>
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-white">
            Your Health & Fitness Guide
          </h1>
          <p className="text-xl md:text-2xl text-white/90">
            Get expert answers powered by scientific research
          </p>
        </div>
      </div>
    </div>
  );
}
