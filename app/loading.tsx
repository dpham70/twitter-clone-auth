import MainLayout from "@/components/main-layout";

export default function Loading() {
  return (
    <MainLayout>
      <div className="min-h-[70dvh] flex items-center justify-center">
        <div className="max-w-2xl mx-auto flex items-center justify-center h-full">
          <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </MainLayout>
  );
}
