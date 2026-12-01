
import { Badge } from "@/components/ui/badge";
import { UserStatus } from "@/types/doctor.types";

interface IStatusBadgeCellProps {
    status : UserStatus;
}

const StatusBadgeCell = ({ status }: IStatusBadgeCellProps) => {
  return (
<Badge
  className="px-2 py-1"
  variant={
    status === UserStatus.ACTIVE
      ? "default"
      : status === UserStatus.BLOCKED
        ? "destructive"
        : "secondary"
  }
>
  <span className="text-sm capitalize">
    {status.toLowerCase()}
  </span>
</Badge>
  )
}

export default StatusBadgeCell