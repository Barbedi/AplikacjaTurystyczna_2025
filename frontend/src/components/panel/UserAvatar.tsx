import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import filesService from "@/services/files.service";

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  className?: string;
}

const UserAvatar = ({ name, image, className }: UserAvatarProps) => (
  <Avatar className={cn("size-10", className)}>
    {image && (
      <AvatarImage
        src={filesService.getImgUrl(image)}
        alt=""
        className="object-cover"
      />
    )}
    <AvatarFallback className="bg-secondary font-medium text-secondary-foreground">
      {name?.trim().charAt(0).toUpperCase() || "?"}
    </AvatarFallback>
  </Avatar>
);

export default UserAvatar;
