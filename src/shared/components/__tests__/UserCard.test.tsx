import { render } from '@testing-library/react';
import moment from 'moment';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import DialectEnum from 'src/backend/shared/constants/DialectEnum';
import GenderEnum from 'src/backend/shared/constants/GenderEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import UserCard from '../UserCard';

jest.mock('src/shared/DataCollectionAPI');
jest.mock('src/Core/Dashboard/network');

describe('UserCard', () => {
  it('render user information', async () => {
    const user = {
      displayName: 'First name',
      email: 'email@email.com',
      photoURL: '',
      age: moment().toDate(),
      dialects: [DialectEnum.ABI],
      gender: GenderEnum.FEMALE,
      languages: [LanguageEnum.IGBO],
      role: UserRoles.ADMIN,
    };
    const { findByText } = render(
      <TestContext>
        <UserCard user={user} />
      </TestContext>,
    );

    await findByText('Languages:');
    await findByText('Igbo');
    await findByText('Gender:');
    await findByText('Female');
    await findByText('Role:');
    await findByText('Admin');
    await findByText('Assigned groups:');
    await findByText('Email:');
    await findByText('email@email.com');
  });

  it('renders empty not selected fields', async () => {
    const user = {
      displayName: 'First name',
      email: 'email@email.com',
      photoURL: '',
      age: 18,
      dialects: [DialectEnum.ABI],
      gender: GenderEnum.UNSPECIFIED,
      languages: [],
    };
    const { findAllByText } = render(
      <TestContext>
        <UserCard user={user} />
      </TestContext>,
    );

    await findAllByText('Not selected');
  });
});
