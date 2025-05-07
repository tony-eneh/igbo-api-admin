import { ObjectDataSource, RelationalDataSource } from 'src/backend/controllers/utils/interfaces';
import Collection from 'src/shared/constants/Collection';
import { request } from 'src/shared/utils/request';

export const getRelationalDataSources = async (): Promise<RelationalDataSource[]> => {
  const { data: result } = await request<{ relationalDataSources: RelationalDataSource[] }>({
    method: 'GET',
    url: `${Collection.RELATIONAL_DATA_SOURCES}`,
  });
  return result.relationalDataSources;
};

export const postRelationalDataSource = async (
  data: Pick<RelationalDataSource, 'title' | 'uri'>,
): Promise<RelationalDataSource> => {
  const { data: result } = await request<{ relationalDataSource: RelationalDataSource }>({
    method: 'POST',
    url: `${Collection.RELATIONAL_DATA_SOURCES}`,
    data,
  });
  return result.relationalDataSource;
};

export const putRelationalDataSource = async (id: string): Promise<RelationalDataSource> => {
  const { data: result } = await request<{ relationalDataSource: RelationalDataSource }>({
    method: 'PUT',
    url: `${Collection.RELATIONAL_DATA_SOURCES}/${id}`,
  });
  return result.relationalDataSource;
};

export const deleteRelationalDataSource = async (id: string): Promise<boolean> => {
  const { data: result } = await request<{ success: true }>({
    method: 'DELETE',
    url: `${Collection.RELATIONAL_DATA_SOURCES}/${id}`,
  });
  return result.success;
};

export const selectRelationalDataSource = async (id: string): Promise<RelationalDataSource> => {
  const { data: result } = await request<{ relationalDataSource: RelationalDataSource }>({
    method: 'PUT',
    url: `${Collection.RELATIONAL_DATA_SOURCES}/${id}`,
  });
  return result.relationalDataSource;
};

export const getObjectDataSources = async (): Promise<ObjectDataSource[]> => {
  const { data: result } = await request<{ objectDataSources: ObjectDataSource[] }>({
    method: 'GET',
    url: `${Collection.OBJECT_DATA_SOURCES}`,
  });
  return result.objectDataSources;
};

export const postObjectDataSource = async (
  data: Pick<ObjectDataSource, 'title' | 'uri'>,
): Promise<ObjectDataSource> => {
  const { data: result } = await request<{ objectDataSource: ObjectDataSource }>({
    method: 'POST',
    url: `${Collection.OBJECT_DATA_SOURCES}`,
    data,
  });
  return result.objectDataSource;
};

export const putObjectDataSource = async (id: string): Promise<ObjectDataSource> => {
  const { data: result } = await request<{ objectDataSource: ObjectDataSource }>({
    method: 'PUT',
    url: `${Collection.OBJECT_DATA_SOURCES}/${id}`,
  });
  return result.objectDataSource;
};

export const deleteObjectDataSource = async (id: string): Promise<boolean> => {
  const { data: result } = await request<{ success: true }>({
    method: 'DELETE',
    url: `${Collection.OBJECT_DATA_SOURCES}/${id}`,
  });
  return result.success;
};

export const selectObjectDataSource = async (id: string): Promise<ObjectDataSource> => {
  const { data: result } = await request<{ objectDataSource: ObjectDataSource }>({
    method: 'PUT',
    url: `${Collection.OBJECT_DATA_SOURCES}/${id}`,
  });
  return result.objectDataSource;
};
