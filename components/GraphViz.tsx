'use client';
import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { GraphNode, GraphLink } from '@/lib/types';

interface Props {
  nodes: GraphNode[];
  links: GraphLink[];
}

export default function GraphViz({ nodes, links }: Props) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current || nodes.length === 0) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const W = ref.current.clientWidth || 600;
    const H = 380;

    const defs = svg.append('defs');
    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Clip paths for avatars
    nodes.filter(n => n.type === 'person' && n.avatar).forEach(n => {
      defs.append('clipPath').attr('id', `clip-${n.id}`)
        .append('circle').attr('r', 28);
    });

    const sim = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links as any).id((d: any) => d.id).distance(130))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide(55));

    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#4ade80')
      .attr('stroke-opacity', 0.35)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,4');

    const linkLabel = svg.append('g')
      .selectAll('text')
      .data(links)
      .join('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('fill', '#6b7280')
      .text(d => d.label);

    const nodeG = svg.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .call(d3.drag<any, any>()
        .on('start', (event, d) => {
          if (!event.active) sim.alphaTarget(0.3).restart();
          d.fx = d.x; d.fy = d.y;
        })
        .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
        .on('end', (event, d) => {
          if (!event.active) sim.alphaTarget(0);
          d.fx = null; d.fy = null;
        })
      )
      .on('click', (_, d) => {
        if (d.url) window.open(d.url, '_blank');
      });

    // Person nodes — circular with avatar
    nodeG.filter(d => d.type === 'person').each(function(d) {
      const g = d3.select(this);
      g.append('circle').attr('r', 32).attr('fill', '#111827').attr('stroke', '#4ade80').attr('stroke-width', 2).attr('filter', 'url(#glow)');
      if (d.avatar) {
        g.append('image').attr('href', d.avatar).attr('width', 56).attr('height', 56).attr('x', -28).attr('y', -28).attr('clip-path', `url(#clip-${d.id})`);
      }
      g.append('text').attr('y', 48).attr('text-anchor', 'middle').attr('font-size', '12px').attr('font-weight', '600').attr('fill', '#f9fafb').text(d.label);
    });

    // Signal nodes — diamond/pill shaped
    nodeG.filter(d => d.type === 'signal').each(function(d) {
      const g = d3.select(this);
      const w = Math.max(d.label.length * 7.5 + 20, 80);
      g.append('rect').attr('x', -w / 2).attr('y', -16).attr('width', w).attr('height', 32).attr('rx', 16).attr('fill', '#1f2937').attr('stroke', '#374151').attr('stroke-width', 1);
      g.append('text').attr('text-anchor', 'middle').attr('dominant-baseline', 'central').attr('font-size', '11px').attr('fill', '#d1d5db').text(d.label);
    });

    sim.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkLabel
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      nodeG.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => { sim.stop(); };
  }, [nodes, links]);

  return (
    <svg
      ref={ref}
      width="100%"
      height="380"
      style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #0f172a 100%)', borderRadius: '12px' }}
    />
  );
}