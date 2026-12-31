import Link from "next/link";
import { PageTitle } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="wrap">
      <PageTitle intro="There is no page at this address. The record may have a different number.">
        No such record
      </PageTitle>
      <Link href="/records" className="button">
        See all records
      </Link>
    </div>
  );
}
