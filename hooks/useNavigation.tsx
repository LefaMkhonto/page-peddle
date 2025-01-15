import { MessageSquare, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export const useNavigation = () => {
  const pathname = usePathname();

  if (pathname != null) {
    const paths = useMemo(
      () => [
        {
          name: "Conversations",
          href: "/chat/conversations",
          icon: <MessageSquare />,
          active: pathname.startsWith("/chat/conversations"),
        },
        // {
        //   name: "Archive",
        //   href: "/chat/friends",
        //   icon: <Users />,
        //   active: pathname.startsWith("/chat/friends"),
        // },
      ],
      [pathname]
    );

    return paths;
  }
};
