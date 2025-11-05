import { Button } from "@/components/ui/button";

function App() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
      <h1 className="text-4xl font-bold mb-6 text-green-600">LendAPlate</h1>
      <p className="mb-6 text-lg text-muted-foreground">
        Food Rescue and Surplus Sharing Hub
      </p>
      <Button>
        Get Started
      </Button>
    </div>
  );
}

export default App;