export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-[3px] border-dark-600 border-t-accent-primary animate-spin" />
        <div className="absolute inset-0 w-12 h-12 rounded-full border-[3px] border-transparent border-b-accent-secondary animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.8s" }} />
      </div>
    </div>
  );
}
