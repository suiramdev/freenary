interface ListedAccount {
  id: string;
  institutionName: string;
  name: string | null;
}

export interface AccountChoice {
  id: string;
  name: string;
}

const NAME_SEPARATOR = " · ";

export const accountChoicesOf = (
  accounts: readonly ListedAccount[]
): AccountChoice[] =>
  accounts.map(({ id, institutionName, name }) => {
    const isShared = accounts.some(
      (other) => other.id !== id && other.name === name
    );

    if (name === null) {
      return { id, name: institutionName };
    }

    return {
      id,
      name: isShared ? [name, institutionName].join(NAME_SEPARATOR) : name,
    };
  });
