import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation tokenCreate(
    $givenName: String
    $familyName: String
    $email: Email
    $mobile: String
    $idNumber: String
    $idType: IdType
    $idCountry: Country
    $bank: UniversalBranchCode
    $accountNumber: String
    $accountType: BankAccountType
    $organizationName: String
    $organizationTradeName: String
    $organizationType: OrganizationType
    $organizationRegistrationNumber: String
    $organizationTaxNumber: String
  ) {
    tokenCreate(
      input: {
        user: {
          givenName: $givenName
          familyName: $familyName
          email: $email
          mobile: $mobile
          idNumber: $idNumber
          idType: $idType
          idCountry: $idCountry
        }
        organization: {
          name: $organizationName
          tradeName: $organizationTradeName
          type: $organizationType
          registrationNumber: $organizationRegistrationNumber
          taxNumber: $organizationTaxNumber
        }
        bankAccount: {
          bank: $bank
          accountNumber: $accountNumber
          accountType: $accountType
        }
      }
    ) {
      id
      name
      reference
      user {
        givenName
        familyName
        email
        mobile
        idNumber
      }
      organization {
        name
        tradeName
        type
        registration
        taxNumber
      }
    }
  }
`;

export async function createToken(input: {
  givenName: string | null | undefined;
  familyName: string | null | undefined;
  email: string;
  //   mobile: string;
  //   idNumber: string;
  //   idType: string;
  //   idCountry: string;
  //   bank: string;
  //   accountNumber: string;
  //   accountType: "CHEQUE" | "SAVINGS" | "TRANSACTIONAL" | "";
  //   organizationName: string;
  //   organizationTradeName: string;
  //   organizationType:
  //     | "PRIVATE"
  //     | "PUBLIC"
  //     | "PARTNERSHIP"
  //     | "SOLE_PROPRIETORSHIP"
  //     | "";
  //   organizationRegistrationNumber: string;
  //   organizationTaxNumber: string;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    givenName: input.givenName,
    familyName: input.familyName,
    email: input.email,
    // mobile: input.mobile,
    // idNumber: input.idNumber,
    // idType: input.idType,
    // idCountry: input.idCountry,
    // bank: input.bank,
    // accountNumber: input.accountNumber,
    // accountType: input.accountType,
    // organizationName: input.organizationName,
    // organizationTradeName: input.organizationTradeName,
    // organizationType: input.organizationType,
    // organizationRegistrationNumber: input.organizationRegistrationNumber,
    // organizationTaxNumber: input.organizationTaxNumber,
  };

  const data = await client.request(mutation, variables);
  return data;
}
