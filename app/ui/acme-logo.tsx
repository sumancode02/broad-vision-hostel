import { BuildingOffice2Icon } from '@heroicons/react/24/outline';
import { lusitana } from '@/app/ui/fonts';

export default function AcmeLogo() {
  return (
    <div
      className={`${lusitana.className} flex flex-row items-center leading-none text-white`}
    >
      <BuildingOffice2Icon className="h-9 w-9 shrink-0 mr-2.5" />
      <p className="text-xl font-bold leading-snug">
        Broad Vision Boys&apos; Hostel
      </p>
    </div>
  );
}