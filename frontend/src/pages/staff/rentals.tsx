import SEO from "@/components/seo";
import { useAccount } from "@/components/ui/account-provider";
import type { RentalListing } from "@/types/rentals";
import { accountRequest } from "@/utils/api/account";
import {
  Box,
  Button,
  chakra,
  Container,
  Field,
  Flex,
  Heading,
  Input,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useEffect, useState } from "react";

type PropertyOption = {
  id: number;
  name: string;
  address: string;
  status: string;
};
export default function StaffRentals() {
  const { profile } = useAccount();
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [editing, setEditing] = useState<RentalListing | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (profile?.role !== "staff") return;
    let active = true;
    Promise.all([
      accountRequest<RentalListing[]>("/staff/rentals"),
      accountRequest<PropertyOption[]>("/staff/properties"),
    ])
      .then(([rentals, options]) => {
        if (active) {
          setListings(rentals);
          setProperties(options);
          setError("");
        }
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile?.role, revision]);
  const [dates] = useState(() => ({
    today: new Date().toISOString().slice(0, 10),
    expires: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  }));
  const { today, expires } = dates;
  return (
    <>
      <SEO title="Manage rental openings" noIndex />
      <Box flex="1" bg="var(--site-bg)" color="var(--site-fg)">
        <Container maxW="1000px" py={10}>
          <NextLink href="/staff">← Staff dashboard</NextLink>
          <Heading as="h1" mt={4} mb={3}>
            Rental openings
          </Heading>
          {profile?.role !== "staff" ? (
            <Text>Sign in with a staff account to manage rental openings.</Text>
          ) : (
            <Stack gap={6}>
              <Text>
                Post an opening at an existing property or add a standalone
                rental. Only available listings whose move-in date has arrived
                and whose posting has not expired appear on the public page.
                Linked properties must be published.
              </Text>
              <NextLink href="/rentals" style={{ textDecoration: "underline" }}>
                View rentals available now →
              </NextLink>
              {error && (
                <Text role="alert" color="fg.error">
                  {error}
                </Text>
              )}
              {notice && <Text role="status">{notice}</Text>}
              <chakra.form
                key={`${editing?.id ?? "new"}:${formKey}`}
                p={6}
                bg="var(--site-surface)"
                borderRadius="xl"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(event.currentTarget),
                  );
                  setPending(true);
                  setError("");
                  setNotice("");
                  try {
                    await accountRequest(
                      editing
                        ? `/staff/rentals/${editing.id}`
                        : "/staff/rentals",
                      editing ? "PATCH" : "POST",
                      data,
                    );
                    setNotice("Rental opening saved.");
                    setEditing(null);
                    setFormKey(formKey + 1);
                    setLoading(true);
                    setRevision(revision + 1);
                  } catch (error) {
                    setError(
                      error instanceof Error
                        ? error.message
                        : "Could not save the rental.",
                    );
                  } finally {
                    setPending(false);
                  }
                }}
              >
                <Stack gap={4}>
                  <Heading as="h2" size="lg">
                    {editing ? "Edit opening" : "Post a rental opening"}
                  </Heading>
                  <Field.Root>
                    <Field.Label>Existing property (optional)</Field.Label>
                    <chakra.select
                      bg="var(--site-control)"
                      borderWidth="1px"
                      borderColor="var(--site-border)"
                      borderRadius="lg"
                      p={3}
                      name="property_id"
                      defaultValue={editing?.property_id ?? ""}
                      onChange={(event) => {
                        const property = properties.find(
                          (item) => item.id === Number(event.target.value),
                        );
                        const form = event.target.form;
                        if (property && form) {
                          const title = form.elements.namedItem(
                            "title",
                          ) as HTMLInputElement;
                          const address = form.elements.namedItem(
                            "address",
                          ) as HTMLInputElement;
                          if (!title.value) title.value = property.name;
                          if (!address.value) address.value = property.address;
                        }
                      }}
                    >
                      <option value="">Standalone rental</option>
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.name}
                          {property.status !== "published"
                            ? ` (${property.status})`
                            : ""}
                        </option>
                      ))}
                    </chakra.select>
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>Title</Field.Label>
                    <Input
                      name="title"
                      required
                      maxLength={160}
                      defaultValue={editing?.title}
                    />
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>Address</Field.Label>
                    <Input
                      name="address"
                      required
                      maxLength={500}
                      defaultValue={editing?.address}
                    />
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>Rental details</Field.Label>
                    <Textarea
                      name="description"
                      required
                      maxLength={5000}
                      defaultValue={editing?.description}
                    />
                  </Field.Root>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                    <Field.Root required>
                      <Field.Label>Bedrooms (0 for studio)</Field.Label>
                      <Input
                        name="bedrooms"
                        type="number"
                        min={0}
                        max={20}
                        step={1}
                        required
                        defaultValue={editing?.bedrooms}
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Bathrooms</Field.Label>
                      <Input
                        name="bathrooms"
                        type="number"
                        min={0.1}
                        max={99.9}
                        step={0.1}
                        required
                        defaultValue={editing?.bathrooms}
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Monthly rent ($)</Field.Label>
                      <Input
                        name="monthly_rent"
                        type="number"
                        min={0}
                        max={99999999.99}
                        step={0.01}
                        required
                        defaultValue={editing?.monthly_rent}
                      />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label>Rent basis</Field.Label>
                      <chakra.select
                        bg="var(--site-control)"
                        borderWidth="1px"
                        borderColor="var(--site-border)"
                        borderRadius="lg"
                        p={3}
                        name="rent_basis"
                        defaultValue={editing?.rent_basis ?? "per_unit"}
                      >
                        <option value="per_unit">Per unit</option>
                        <option value="per_bedroom">Per bedroom</option>
                      </chakra.select>
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Available from</Field.Label>
                      <Input
                        name="available_from"
                        type="date"
                        required
                        defaultValue={
                          editing?.available_from.slice(0, 10) ?? today
                        }
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Posting expires on</Field.Label>
                      <Input
                        name="expires_on"
                        type="date"
                        required
                        defaultValue={
                          editing?.expires_on.slice(0, 10) ?? expires
                        }
                      />
                    </Field.Root>
                  </SimpleGrid>
                  <Field.Root required>
                    <Field.Label>Contact or application website</Field.Label>
                    <Input
                      name="contact_url"
                      type="url"
                      required
                      maxLength={2048}
                      defaultValue={editing?.contact_url}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Status</Field.Label>
                    <chakra.select
                      bg="var(--site-control)"
                      borderWidth="1px"
                      borderColor="var(--site-border)"
                      borderRadius="lg"
                      p={3}
                      name="status"
                      defaultValue={editing?.status ?? "draft"}
                    >
                      <option value="draft">Draft</option>
                      <option value="available">Available</option>
                      <option value="rented">Rented</option>
                    </chakra.select>
                  </Field.Root>
                  <Flex gap={3}>
                    <Button
                      type="submit"
                      loading={pending}
                      disabled={pending || loading}
                    >
                      Save opening
                    </Button>
                    {editing && (
                      <Button
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                          setEditing(null);
                          setFormKey(formKey + 1);
                        }}
                      >
                        Cancel editing
                      </Button>
                    )}
                  </Flex>
                </Stack>
              </chakra.form>
              <Heading as="h2" size="lg">
                Posted openings
              </Heading>
              {loading ? (
                <Text role="status">Loading openings…</Text>
              ) : (
                <>
                  <Button
                    variant="outline"
                    alignSelf="start"
                    onClick={() => {
                      setLoading(true);
                      setRevision(revision + 1);
                    }}
                  >
                    Refresh openings
                  </Button>
                  {!listings.length && <Text>No rental openings yet.</Text>}
                  {listings.map((listing) => (
                    <Flex
                      key={listing.id}
                      gap={4}
                      justify="space-between"
                      align="center"
                      p={4}
                      bg="var(--site-surface)"
                      borderRadius="lg"
                    >
                      <Box>
                        <Text fontWeight="bold">{listing.title}</Text>
                        <Text fontSize="sm">
                          {listing.status} · Available{" "}
                          {listing.available_from.slice(0, 10)} · Expires{" "}
                          {listing.expires_on.slice(0, 10)}
                        </Text>
                      </Box>
                      <Button
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                          setEditing(listing);
                          setNotice("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </Button>
                    </Flex>
                  ))}
                </>
              )}
            </Stack>
          )}
        </Container>
      </Box>
    </>
  );
}
