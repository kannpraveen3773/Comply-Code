export const api = {
  // Projects
  async uploadProject(name: string, description: string, version: string, file: File): Promise<any> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('version', version);
    formData.append('file', file);

    const response = await fetch('http://localhost:8000/api/projects/', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to upload project.');
    }
    return response.json();
  },

  // Requirements Document Upload
  async uploadRequirementDocument(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('http://localhost:8000/api/requirements/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to upload requirement document.');
    }
    return response.json();
  },

  async listProjects(): Promise<any[]> {
    const response = await fetch('http://localhost:8000/api/projects/');
    if (!response.ok) throw new Error('Failed to fetch projects.');
    return response.json();
  },
};