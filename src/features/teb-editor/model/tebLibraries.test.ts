import { describe, expect, it } from 'vitest';
import type { StudioProject, StudioTebLink, StudioTebNode } from '../../../shared/types/project';
import { createProjectNode, emptyScheme } from './projectScheme';
import { createLibraryTemplate, instantiateLibraryTemplate, libraryMetricOptions, saveLibraryType, type LibraryTypeOptions } from './tebLibraries';
import { projectTebTests } from './tebTests';

const options: LibraryTypeOptions = {
  libraryName: 'Мои ТЭБы',
  category: 'Управление временем',
  name: 'Задержка',
  iconShape: 'advance',
  parameters: [{ Id: 1, Type: 'Numeric', NameInModel: 'Duration', DefaultValue: '5', Value: '8' }],
};

function node(id: string): StudioTebNode {
  return {
    ...createProjectNode({ id, label: id, kind: 'teb', x: 10, y: 20, width: 160, height: 60 }, emptyScheme()),
    GpssText: ' ADVANCE Duration',
  };
}

function link(id: string, from: string, to: string, fromPort = 2, toPort = 1): StudioTebLink {
  return {
    Id: id,
    FromNodeId: from,
    ToNodeId: to,
    FromPortId: fromPort,
    ToPortId: toPort,
    Priority: 0,
    Probability: 0,
    OrderIndex: 0,
    Points: [],
  };
}

function projectWith(source: StudioTebNode): StudioProject {
  return {
    Id: 'project',
    Name: 'Проект',
    Models: [
      {
        Name: 'Модель',
        IsCurrent: true,
        Forms: [],
        Scheme: { ...emptyScheme(), Nodes: [source, node('neighbor')], Links: [link('existing', 'neighbor', source.Id)] },
      },
    ],
    Libraries: [],
    ImportNotes: [],
  };
}

describe('TEB libraries', () => {
  it('saves an independent class and initializes values for each new instance', () => {
    const source = { ...node('source'), Parameters: options.parameters };
    const project = projectWith(source);
    const result = saveLibraryType(project, source, options);
    const [library] = result.Libraries;
    const [entry] = library.Classes;
    const scheme = project.Models[0].Scheme!;
    const first = instantiateLibraryTemplate(library, entry, scheme, { x: 140, y: 70 });
    const second = instantiateLibraryTemplate(library, entry, { ...scheme, Nodes: [...scheme.Nodes, first] }, { x: 240, y: 70 });

    expect(result.Models).toBe(project.Models);
    expect(scheme.Nodes[0].Parameters[0].Value).toBe('8');
    expect(scheme.Links[0]).toMatchObject({ Id: 'existing', ToNodeId: source.Id, ToPortId: 1 });
    expect(entry.Template.Id).toBe(entry.Template.ClassId);
    expect(entry.Template.ClassId).not.toBe(source.ClassId);
    expect(first).toMatchObject({
      Header: 'Задержка',
      IconShape: 'advance',
      ClassId: entry.Template.ClassId,
      LibraryId: library.Id,
      X: 140,
      Y: 70,
      GpssText: ' ADVANCE Duration',
      Parameters: [{ Id: 1, NameInModel: 'Duration', Value: '5' }],
    });
    expect(first.Id).not.toBe(second.Id);
    expect(first.NameInModel).not.toBe(second.NameInModel);
    expect(first.Inputs[0]).not.toBe(source.Inputs[0]);
    first.Parameters[0].Value = '13';
    expect(second.Parameters[0].Value).toBe('5');
    expect(source.Parameters[0].Value).toBe('8');
  });

  it('reconnects a copied composite through its own child nodes, boundaries and port definitions', () => {
    const source: StudioTebNode = {
      ...node('source'),
      Kind: 'composite',
      Child: {
        ...emptyScheme(),
        Nodes: [{ ...node('inner'), Parameters: options.parameters }],
        Boundary: [
          { Id: 'input', Direction: 'input', DefinitionId: 1 },
          { Id: 'output', Direction: 'output', DefinitionId: 2 },
        ],
        Links: [link('enter', 'input', 'inner', 1, 1), link('exit', 'inner', 'output', 2, 2), link('external', 'inner', 'neighbor')],
        Decors: [{ Kind: 'text', X: 2, Y: 3, Width: 40, Height: 20, Text: 'Содержимое' }],
      },
    };
    const [library] = saveLibraryType(projectWith(source), source, options).Libraries;
    const [entry] = library.Classes;
    const instance = instantiateLibraryTemplate(library, entry, emptyScheme(), { x: 1, y: 2 });
    const {
      Nodes: [inner],
      Boundary: [input, output],
      Links: links,
    } = instance.Child!;

    expect(inner.Id).not.toBe('inner');
    expect(inner.Id).not.toBe(entry.Template.Child!.Nodes[0].Id);
    expect(inner.Parameters[0].Value).toBe('8');
    expect(input.Id).not.toBe('input');
    expect(output.Id).not.toBe('output');
    expect(input.DefinitionId).toBe(instance.Inputs[0].Id);
    expect(output.DefinitionId).toBe(instance.Outputs[0].Id);
    expect(links).toHaveLength(2);
    expect(links[0]).toMatchObject({ FromNodeId: input.Id, FromPortId: 1, ToNodeId: inner.Id, ToPortId: 1 });
    expect(links[1]).toMatchObject({ FromNodeId: inner.Id, FromPortId: 2, ToNodeId: output.Id, ToPortId: 2 });
    expect(links[0].Id).not.toBe('enter');
    expect(instance.Child!.Decors).toEqual(source.Child!.Decors);
    expect(instance.Child!.Decors[0]).not.toBe(source.Child!.Decors[0]);
    expect(source.Child!.Links).toHaveLength(3);
  });

  it('distinguishes resources with identical names in different nested schemes and remaps the chosen path for each copy', () => {
    function branch(id: string): StudioTebNode {
      return { ...node(id), Kind: 'composite', Child: { ...emptyScheme(), Nodes: [node('service')] } };
    }
    const source: StudioTebNode = {
      ...node('source'),
      Kind: 'composite',
      Child: { ...emptyScheme(), Nodes: [branch('first'), branch('second')] },
    };
    const variants = libraryMetricOptions(source, [
      { NodeId: 'service', SchemePath: ['source', 'first'], Kind: 'facility', Source: 'cash', Entity: 'first_service_cash' },
      { NodeId: 'service', SchemePath: ['source', 'second'], Kind: 'facility', Source: 'cash', Entity: 'second_service_cash' },
    ]);
    expect(variants.map(({ label }) => label)).toEqual(['Загрузка устройства — first / service / cash', 'Загрузка устройства — second / service / cash']);
    const [library] = saveLibraryType(projectWith(source), source, { ...options, schemeMetric: variants[1].metric }).Libraries;
    const [entry] = library.Classes;
    const templateBranch = entry.Template.Child!.Nodes[1];
    expect(entry.Template.SchemeMetric).toEqual({ Kind: 'facility', Source: 'cash', NodePath: [templateBranch.Id, templateBranch.Child!.Nodes[0].Id] });

    const instance = instantiateLibraryTemplate(library, entry, emptyScheme(), { x: 1, y: 2 });
    const instanceBranch = instance.Child!.Nodes[1];
    expect(instance.SchemeMetric).toEqual({ Kind: 'facility', Source: 'cash', NodePath: [instanceBranch.Id, instanceBranch.Child!.Nodes[0].Id] });
    expect(instance.SchemeMetric).not.toEqual(entry.Template.SchemeMetric);
    expect(source.SchemeMetric).toBeUndefined();
    expect(createLibraryTemplate(instance, { ...options, schemeMetric: null }).SchemeMetric).toBeNull();
  });

  it('guards editable libraries and unique class names within each category', () => {
    const source = node('source');
    const project = saveLibraryType(projectWith(source), source, options);
    const [library] = project.Libraries;
    const existing = { ...options, libraryId: library.Id };
    const locked = { ...project, Libraries: [{ ...library, IsEditable: false }] };

    expect(() => saveLibraryType(locked, source, { ...existing, name: 'Второй' })).toThrow();
    expect(() => saveLibraryType(project, source, { ...existing, name: ' задержка ' })).toThrow();
    expect(() => saveLibraryType(project, source, { ...existing, libraryId: 'missing' })).toThrow();
    const updated = saveLibraryType(project, source, { ...existing, category: 'Другая категория' }).Libraries[0];
    expect(updated).toMatchObject({ Id: library.Id, Version: '1.1.0.0' });
    expect(updated.Classes).toHaveLength(2);
    const legacy = { ...project, Libraries: [{ ...library, Version: 'custom-release' }] };
    expect(saveLibraryType(legacy, source, { ...existing, name: 'Второй' }).Libraries[0].Version).toBe('custom-release');
    expect(createLibraryTemplate(source, options).Parameters).not.toBe(options.parameters);
  });

  it('uses the same identity for a legacy library and its newly inserted instances', () => {
    const source = node('source');
    const project = projectWith(source);
    const legacy = { Id: '', Name: 'Старая библиотека', Version: '1.0', IsEditable: true, Classes: [] };
    const updated = saveLibraryType({ ...project, Libraries: [legacy] }, source, {
      ...options,
      libraryId: 'legacy:v1:Старая библиотека',
    });
    const [library] = updated.Libraries;

    expect(library.Id).toBe('legacy:v1:Старая библиотека');
    expect(instantiateLibraryTemplate(legacy, library.Classes[0], emptyScheme(), { x: 0, y: 0 }).LibraryId).toBe(library.Id);
  });

  it('accepts reused local GPSS names in distinct instances of a composite type', () => {
    const source: StudioTebNode = {
      ...node('source'),
      Kind: 'composite',
      Child: { ...emptyScheme(), Nodes: [{ ...node('inner'), NameInModel: 'delay' }] },
    };
    const [library] = saveLibraryType(projectWith(source), source, options).Libraries;
    const [entry] = library.Classes;
    const base = { ...emptyScheme(), Nodes: [source, node('neighbor')], Links: [link('existing', 'neighbor', 'source')] };
    const first = instantiateLibraryTemplate(library, entry, base, { x: 0, y: 0 });
    const populated = { ...base, Nodes: [...base.Nodes, first] };
    const second = instantiateLibraryTemplate(library, entry, populated, { x: 0, y: 0 });
    const scheme = { ...populated, Nodes: [...populated.Nodes, second] };
    const descriptions = projectTebTests({ Name: 'Модель', IsCurrent: true, Forms: [], Scheme: scheme }, null).filter(
      (check) => check.name === 'Описание ТЭБа' && check.schemePath?.length === 1,
    );

    expect(descriptions.map((check) => check.status)).toEqual(['passed', 'passed', 'passed']);
    expect(descriptions.map((check) => check.schemePath)).toEqual([[source.Id], [first.Id], [second.Id]]);
    expect(scheme.Links[0]).toMatchObject({ Id: 'existing', FromNodeId: 'neighbor', ToNodeId: 'source' });
  });
});
