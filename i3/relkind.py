from paired import Pair
O = "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | ''"
N = "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | 'packagedIn' | ''"
p = Pair('RelationshipModel')
p.ts_rep(f"  kind: {O} = '';", f"  kind: {N} = '';")
p.df_rep(f'          type: "{O}",', f'          type: "{N}",')
p.save()
