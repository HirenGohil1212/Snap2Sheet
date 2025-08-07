import Snap2SheetClient from '@/components/snap2sheet-client';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-5xl space-y-8">
        <header className="text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-5xl md:text-6xl">
            Snap2Sheet
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Instantly extract text from images and export to a spreadsheet.
          </p>
        </header>
        <Snap2SheetClient />
      </div>
    </main>
  );
}
