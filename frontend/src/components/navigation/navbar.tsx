import { useAccount } from "@/components/ui/account-provider";
import { useAuth } from "@/components/ui/auth-provider";
import { ColorModeButton } from "@/components/ui/color-mode";
import { notifyError, notifySuccess } from "@/components/ui/toaster";
import UserAvatar from "@/components/ui/user-avatar";
import {
  Box,
  Button,
  Flex,
  IconButton,
  Menu,
  Portal,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  FiChevronDown,
  FiLogOut,
  FiMap,
  FiMenu,
  FiSearch,
  FiShield,
  FiUser,
  FiX,
} from "react-icons/fi";

export default function NavBar() {
  const pathname = usePathname();
  const { session, loading, logout } = useAuth();
  const { profile } = useAccount();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const housingItems = [
    { label: "Properties", href: "/properties" },
    { label: "Available now", href: "/rentals" },
    { label: "Agencies", href: "/agencies" },
  ];
  const mainItems = [
    { label: "Interactive map", href: "/map" },
    { label: "Submit", href: "/submit" },
  ];
  const navLink = (item: (typeof mainItems)[number], mobile = false) => {
    const isMap = item.href === "/map";
    const isActive =
      pathname === item.href || pathname?.startsWith(`${item.href}/`);
    return (
      <Button
        key={item.href}
        asChild
        variant="ghost"
        justifyContent={mobile ? "flex-start" : "center"}
        h="44px"
        px={3}
        borderRadius="lg"
        color={
          isMap
            ? "var(--site-chrome)"
            : isActive
              ? "var(--site-brand-accent)"
              : "whiteAlpha.800"
        }
        bg={
          isMap
            ? "var(--site-brand-accent)"
            : isActive
              ? "var(--site-brand-soft)"
              : "transparent"
        }
        fontSize="md"
        fontWeight={isActive ? "semibold" : "medium"}
        _hover={
          isMap
            ? { filter: "brightness(1.08)" }
            : { bg: "whiteAlpha.100", color: "white" }
        }
        _focusVisible={{
          outline: "2px solid var(--site-brand-accent)",
          outlineOffset: "2px",
        }}
      >
        <NextLink
          href={item.href}
          aria-current={isActive ? "page" : undefined}
          onClick={() => setMobileOpen(false)}
        >
          {isMap && <FiMap aria-hidden="true" />}
          {item.label}
        </NextLink>
      </Button>
    );
  };
  return (
    <Box
      as="header"
      flexShrink={0}
      bg="var(--site-chrome)"
      color="white"
      borderBottom="2px solid var(--site-brand-accent)"
    >
      <Flex
        maxW="1200px"
        mx="auto"
        px={{ base: 4, md: 6 }}
        minH={{ base: "72px", lg: "76px" }}
        align="center"
        gap={{ base: 2, lg: 5 }}
      >
        <Box minW={0} flexShrink={{ base: 1, lg: 0 }} mr="auto">
          <NextLink
            href="/"
            onClick={() => setMobileOpen(false)}
            style={{ textDecoration: "none" }}
          >
            <Text
              fontSize={{ base: "1.15rem", lg: "1.4rem" }}
              fontWeight="bold"
              letterSpacing="-0.03em"
              lineHeight="1.2"
              whiteSpace={{ base: "normal", sm: "nowrap" }}
            >
              High Country{" "}
              <Text as="span" color="var(--site-brand-accent)">
                Housing
              </Text>
            </Text>
          </NextLink>
        </Box>
        <Flex
          as="nav"
          aria-label="Main navigation"
          display={{ base: "none", lg: "flex" }}
          align="center"
          gap={0.5}
        >
          <Menu.Root positioning={{ placement: "bottom-start" }}>
            <Menu.Trigger asChild>
              <Button
                variant="ghost"
                h="44px"
                px={3}
                fontSize="md"
                fontWeight="medium"
                color={
                  housingItems.some(
                    (item) =>
                      pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`),
                  )
                    ? "var(--site-brand-accent)"
                    : "white"
                }
                _hover={{ bg: "whiteAlpha.100" }}
                _expanded={{ bg: "whiteAlpha.100" }}
              >
                Find housing <FiChevronDown aria-hidden="true" />
              </Button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content
                  minW="240px"
                  p={2}
                  borderRadius="xl"
                  bg="var(--site-surface)"
                  color="var(--site-fg)"
                  borderWidth="1px"
                  borderColor="var(--site-border)"
                  boxShadow="0 12px 32px rgb(0 0 0 / 20%)"
                >
                  {housingItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);
                    return (
                      <Menu.Item
                        key={item.href}
                        value={item.href}
                        asChild
                        px={4}
                        py={3}
                        borderRadius="lg"
                        fontSize="md"
                        fontWeight={isActive ? "semibold" : "medium"}
                        _highlighted={{ bg: "var(--site-control-hover)" }}
                      >
                        <NextLink
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                        >
                          {item.label}
                        </NextLink>
                      </Menu.Item>
                    );
                  })}
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
          {mainItems.map((item) => navLink(item))}
        </Flex>
        <Flex
          align="center"
          gap={1}
          flexShrink={0}
          pl={{ base: 0, lg: 4 }}
          borderLeftWidth={{ base: 0, lg: "1px" }}
          borderColor="whiteAlpha.200"
        >
          <IconButton
            asChild
            aria-label="Search housing"
            title="Search housing"
            variant="ghost"
            boxSize="40px"
            minW="40px"
            color={
              pathname === "/search" ? "var(--site-brand-accent)" : "white"
            }
            bg={pathname === "/search" ? "whiteAlpha.100" : "transparent"}
            _hover={{ bg: "whiteAlpha.100" }}
          >
            <NextLink
              href="/search"
              aria-current={pathname === "/search" ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
            >
              <FiSearch aria-hidden="true" />
            </NextLink>
          </IconButton>
          <Box display={{ base: "none", lg: "block" }}>
            <ColorModeButton
              color="white"
              boxSize="40px"
              minW="40px"
              _hover={{ bg: "whiteAlpha.100" }}
            />
          </Box>
          {!session ? (
            <Button
              asChild
              variant="ghost"
              p={0}
              h="40px"
              minW="40px"
              px={{ base: 0, lg: 3 }}
              gap={2}
              color="white"
              css={{ "& svg": { width: "20px", height: "20px" } }}
              _hover={{
                bg: "whiteAlpha.100",
                color: "var(--site-brand-accent)",
              }}
            >
              <NextLink href="/auth/login" aria-label="Sign in">
                <FiUser aria-hidden="true" />
                <Text
                  as="span"
                  display={{ base: "none", lg: "inline" }}
                  fontSize="md"
                >
                  Sign in
                </Text>
              </NextLink>
            </Button>
          ) : (
            <Menu.Root positioning={{ placement: "bottom-end" }}>
              <Menu.Trigger asChild>
                <Button
                  aria-label="Open account menu"
                  variant="ghost"
                  p={0}
                  w="40px"
                  h="40px"
                  minW="40px"
                  borderRadius="full"
                  borderWidth="0"
                  bg="transparent"
                  color="white"
                  disabled={loading || signingOut}
                  _hover={{
                    bg: "whiteAlpha.100",
                    color: "var(--site-brand-accent)",
                  }}
                >
                  <Box
                    position="relative"
                    w="40px"
                    h="40px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    css={{
                      "& > svg": {
                        width: "36px",
                        height: "36px",
                        flexShrink: 0,
                      },
                    }}
                  >
                    <UserAvatar
                      size={36}
                      seed={
                        profile?.avatar_seed || `mountaineer-${session.user.id}`
                      }
                      variant={profile?.avatar_variant}
                      palette={profile?.avatar_palette}
                    />
                    <Box
                      position="absolute"
                      right="0"
                      bottom="0"
                      bg="var(--site-chrome)"
                      color="var(--site-brand-accent)"
                      p="2px"
                      borderRadius="sm"
                      css={{ "& > svg": { width: "12px", height: "12px" } }}
                      aria-hidden="true"
                    >
                      <FiChevronDown />
                    </Box>
                  </Box>
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content
                    minW="270px"
                    maxW="calc(100vw - 32px)"
                    p={2}
                    borderRadius="2xl"
                    borderWidth="1px"
                    boxShadow="0 12px 40px rgba(0, 0, 0, 0.22)"
                    css={{
                      "& [role=menuitem]": {
                        padding: "12px 14px",
                        borderRadius: "10px",
                        gap: "12px",
                        fontWeight: 500,
                      },
                      "& [role=menuitem][data-highlighted]": {
                        background: "var(--site-muted-surface)",
                        color: "var(--site-heading)",
                      },
                    }}
                    bg="var(--site-surface)"
                    color="var(--site-fg)"
                    borderColor="var(--site-border)"
                  >
                    <Box
                      px={3}
                      py={4}
                      mb={1}
                      borderBottomWidth="1px"
                      borderColor="var(--site-border)"
                    >
                      <Text fontWeight="bold">
                        {profile?.username || "My Account"}
                      </Text>
                      <Text fontSize="xs" color="var(--site-muted)">
                        Your saved places and reviews
                      </Text>
                    </Box>
                    <Menu.Item value="account" asChild>
                      <NextLink href="/account">
                        <FiUser />
                        My Account
                      </NextLink>
                    </Menu.Item>
                    {profile?.role === "staff" && (
                      <Menu.Item value="staff" asChild>
                        <NextLink href="/staff">
                          <FiShield />
                          Staff Dashboard
                        </NextLink>
                      </Menu.Item>
                    )}

                    <Menu.Separator />
                    <Menu.Item
                      value="logout"
                      onSelect={async () => {
                        setSigningOut(true);
                        try {
                          await logout();
                          notifySuccess("Signed out");
                        } catch (err) {
                          notifyError("Could not sign out", err);
                        } finally {
                          setSigningOut(false);
                        }
                      }}
                    >
                      <FiLogOut />
                      Sign out
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          )}
          <IconButton
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            display={{ base: "inline-flex", lg: "none" }}
            variant="ghost"
            boxSize="40px"
            minW="40px"
            color="white"
            _hover={{ bg: "whiteAlpha.100" }}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </IconButton>
        </Flex>
      </Flex>
      <Box
        id="mobile-navigation"
        display={{ base: mobileOpen ? "block" : "none", lg: "none" }}
        borderTopWidth="1px"
        borderColor="whiteAlpha.200"
        px={4}
        pt={3}
        pb={4}
      >
        <Flex
          as="nav"
          aria-label="Mobile navigation"
          direction="column"
          gap={1}
        >
          {mainItems.slice(0, 1).map((item) => navLink(item, true))}
          {housingItems.map((item) => navLink(item, true))}
          {mainItems.slice(1).map((item) => navLink(item, true))}
        </Flex>
        <Flex
          align="center"
          justify="space-between"
          mt={3}
          pt={3}
          borderTopWidth="1px"
          borderColor="whiteAlpha.200"
        >
          <Text fontSize="sm" color="whiteAlpha.700">
            Appearance
          </Text>
          <ColorModeButton
            color="white"
            boxSize="40px"
            minW="40px"
            _hover={{ bg: "whiteAlpha.100" }}
          />
        </Flex>
      </Box>
    </Box>
  );
}
